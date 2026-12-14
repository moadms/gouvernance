import { randomBytes, randomUUID, createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { isDuplicateKey } from "@/lib/database";
import { checkRateLimit } from "@/lib/rate-limit";
import { publicQuestion } from "@/lib/quiz";
import { roomQuestions } from "@/lib/live-questions";
import { TeacherQuizError } from "@/lib/quiz-settings";
import { teacherQuiz } from "@/lib/teacher-quizzes";

const createSchema = z.object({ action: z.literal("create"), quizId: z.string().min(1).max(100).default("builtin") });
const joinSchema = z.object({ action: z.literal("join"), code: z.string().trim().length(6) });
const startSchema = z.object({ action: z.literal("start"), code: z.string().trim().length(6) });
const answerSchema = z.object({
  action: z.literal("answer"),
  code: z.string().trim().length(6),
  questionId: z.string().max(80),
  answers: z.array(z.string()).max(4),
});
const advanceSchema = z.object({
  action: z.literal("advance"),
  code: z.string().trim().length(6),
});
const schema = z.discriminatedUnion("action", [createSchema, joinSchema, startSchema, answerSchema, advanceSchema]);
const codeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function alias(userId: string): string {
  return `Apprenant ${createHash("sha256").update(userId).digest("hex").slice(0, 4).toUpperCase()}`;
}

export async function GET(request: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  if (!(await checkRateLimit(request, "live-read", 120, 60_000, user.id))) return NextResponse.json({ error: "Trop d'actualisations. Patiente quelques secondes." }, { status: 429 });
  const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase() ?? "";
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) return NextResponse.json({ error: "Code de salle invalide." }, { status: 400 });
  const db = await getDb();
  const room = await db.get(`
    SELECT id, code, teacher_id AS teacherId, state, questions_json AS questionsJson,
      current_index AS currentIndex, question_started_at AS questionStartedAt,
      question_seconds AS questionSeconds, created_at AS createdAt,
      questions_snapshot_json AS questionsSnapshotJson
    FROM live_rooms WHERE code = ?
  `, code) as {
    id: string; code: string; teacherId: string; state: "lobby" | "active" | "finished";
    questionsJson: string; currentIndex: number; questionStartedAt: number | null;
    questionSeconds: number; createdAt: string; questionsSnapshotJson: string | null;
  } | undefined;
  if (!room) return NextResponse.json({ error: "Cette salle n’existe pas." }, { status: 404 });
  const isTeacher = user.role === "teacher" && room.teacherId === user.id;
  const participant = await db.get("SELECT id FROM live_participants WHERE room_id = ? AND user_id = ?", room.id, user.id) as { id: string } | undefined;
  if (!isTeacher && !participant) return NextResponse.json({ error: "Rejoins cette salle pour la consulter." }, { status: 403 });
  const participants = await db.all(`
    SELECT users.id AS userId, users.name, live_participants.points AS points
    FROM live_participants JOIN users ON users.id = live_participants.user_id
    WHERE live_participants.room_id = ? ORDER BY live_participants.joined_at ASC
  `, room.id) as { userId: string; name: string; points: number }[];
  const quiz = roomQuestions(room.questionsJson, room.questionsSnapshotJson, room.questionSeconds);
  const ids = quiz.map((question) => question.id);
  const currentQuestionId = ids[room.currentIndex];
  const question = quiz[room.currentIndex];
  const elapsed = room.questionStartedAt === null ? 0 : Math.max(0, Math.floor((Date.now() - room.questionStartedAt) / 1000));
  const myAnswer = participant && currentQuestionId
    ? await db.get("SELECT 1 AS answered FROM live_answers WHERE participant_id = ? AND question_id = ?", participant.id, currentQuestionId)
    : undefined;
  const standings = room.state === "finished" ? [...participants].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name)).map((item, index) => ({
    rank: index + 1, alias: alias(item.userId), name: item.name, points: item.points, isYou: item.userId === user.id,
  })) : [];
  const corrections = room.state === "finished" ? quiz.map((item) => ({
      id: item.id,
      prompt: item.prompt,
      correctAnswers: item.options.filter((option) => item.correct.includes(option.id)).map((option) => option.text),
      explanation: item.explanation,
    })) : [];
  const response = {
    room: { code: room.code, state: room.state, currentIndex: room.currentIndex, questionCount: ids.length, questionSeconds: room.questionSeconds, secondsRemaining: Math.max(0, room.questionSeconds - elapsed) },
    participants: participants.map((item) => ({ alias: alias(item.userId), name: item.name, isYou: item.userId === user.id })),
    answeredCount: currentQuestionId ? (await db.get("SELECT COUNT(*) AS count FROM live_answers WHERE question_id = ? AND participant_id IN (SELECT id FROM live_participants WHERE room_id = ?)", currentQuestionId, room.id) as { count: number }).count : 0,
    currentQuestion: room.state === "active" && question ? publicQuestion(question) : null,
    answered: Boolean(myAnswer),
    standings,
    corrections,
    canManage: isTeacher,
  };
  return NextResponse.json(response, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  if (!(await checkRateLimit(request, "live", 80, 60_000, user.id))) return NextResponse.json({ error: "Trop de requêtes. Réessaie bientôt." }, { status: 429 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Action ou données invalides." }, { status: 400 });
  const input = parsed.data;
  const db = await getDb();

  if (input.action === "create") {
    if (user.role !== "teacher") return NextResponse.json({ error: "Seul un enseignant peut créer une salle." }, { status: 403 });
    let questions;
    try {
      questions = (await teacherQuiz(user.id, input.quizId)).questions;
    } catch (error) {
      if (error instanceof TeacherQuizError) return NextResponse.json({ error: error.message }, { status: error.status });
      throw error;
    }
    const ids = questions.map((question) => question.id);
    for (let attempt = 0; attempt < 4; attempt++) {
      const code = Array.from({ length: 6 }, () => codeAlphabet[randomBytes(1)[0] % codeAlphabet.length]).join("");
      try {
        await db.run("INSERT INTO live_rooms(id, code, teacher_id, state, questions_json, created_at, questions_snapshot_json, question_seconds) VALUES (?, ?, ?, 'lobby', ?, ?, ?, ?)", randomUUID(), code, user.id, JSON.stringify(ids), new Date().toISOString(), JSON.stringify(questions), questions[0].seconds);
        return NextResponse.json({ code }, { status: 201 });
      } catch (error) {
        if (!isDuplicateKey(error)) throw error;
      }
    }
    throw new Error("Impossible de générer un code de salle unique.");
  }

  const code = input.code.toUpperCase();
  const room = await db.get("SELECT id, teacher_id AS teacherId, state, questions_json AS questionsJson, current_index AS currentIndex, question_started_at AS questionStartedAt, question_seconds AS questionSeconds, questions_snapshot_json AS questionsSnapshotJson FROM live_rooms WHERE code = ?", code) as { id: string; teacherId: string; state: string; questionsJson: string; currentIndex: number; questionStartedAt: number | null; questionSeconds: number; questionsSnapshotJson: string | null } | undefined;
  if (!room) return NextResponse.json({ error: "Cette salle n’existe pas." }, { status: 404 });
  const isTeacher = user.role === "teacher" && room.teacherId === user.id;

  if (input.action === "join") {
    if (user.role !== "student") return NextResponse.json({ error: "Cette action est réservée aux comptes étudiants." }, { status: 403 });
    if (room.state !== "lobby") return NextResponse.json({ error: "Cette partie a déjà commencé ou est terminée." }, { status: 409 });
    const outcome = await db.write(async (tx) => {
      // Le verrou sur la salle sérialise les arrivées : la limite de 100 ne peut pas être dépassée.
      if (!await tx.get("SELECT id FROM live_rooms WHERE id = ? AND state = 'lobby' FOR UPDATE", room.id)) return "closed";
      if (await tx.get("SELECT id FROM live_participants WHERE room_id = ? AND user_id = ?", room.id, user.id)) return "joined";
      if ((await tx.get("SELECT COUNT(*) AS count FROM live_participants WHERE room_id = ?", room.id) as { count: number }).count >= 100) return "full";
      await tx.run("INSERT INTO live_participants(id, room_id, user_id, joined_at) VALUES (?, ?, ?, ?)", randomUUID(), room.id, user.id, new Date().toISOString());
      return "joined";
    });
    if (outcome !== "joined") {
      return NextResponse.json({ error: "La salle est complète (100 participants) ou la partie a déjà commencé." }, { status: 409 });
    }
    return NextResponse.json({ joined: true, code });
  }

  const quiz = roomQuestions(room.questionsJson, room.questionsSnapshotJson, room.questionSeconds);
  if (input.action === "answer") {
    if (user.role !== "student") return NextResponse.json({ error: "Cette action est réservée aux comptes étudiants." }, { status: 403 });
    if (room.state !== "active") return NextResponse.json({ error: "La partie n’accepte pas de réponses." }, { status: 409 });
    const question = quiz[room.currentIndex];
    const questionId = question?.id;
    if (!questionId || questionId !== input.questionId) return NextResponse.json({ error: "La question a changé. Actualise la salle." }, { status: 409 });
    if (!question || input.answers.some((answer) => !question.options.some((option) => option.id === answer))) {
      return NextResponse.json({ error: "La réponse ne correspond pas à cette question." }, { status: 400 });
    }
    const participant = await db.get("SELECT id FROM live_participants WHERE room_id = ? AND user_id = ?", room.id, user.id) as { id: string } | undefined;
    if (!participant) return NextResponse.json({ error: "Rejoins la salle avant de répondre." }, { status: 403 });
    const answeredAt = Date.now();
    if (room.questionStartedAt === null || answeredAt - room.questionStartedAt >= room.questionSeconds * 1000) {
      return NextResponse.json({ error: "Le temps de réponse est écoulé." }, { status: 409 });
    }
    const expected = [...question.correct].sort();
    const submitted = [...new Set(input.answers)].sort();
    const correct = expected.length === submitted.length && expected.every((answer, index) => answer === submitted[index]);
    const remaining = Math.max(0, room.questionSeconds * 1000 - (answeredAt - room.questionStartedAt));
    const points = correct ? 1000 + Math.round(500 * remaining / (room.questionSeconds * 1000)) : 0;
    try {
      const accepted = await db.write(async (tx) => {
        const answer = await tx.run(`
          INSERT INTO live_answers(participant_id, question_id, answer_json, points, answered_at)
          SELECT ?, ?, ?, ?, ? FROM live_rooms WHERE id = ? AND state = 'active' AND current_index = ?
        `, participant.id, questionId, JSON.stringify(submitted), points, answeredAt, room.id, room.currentIndex);
        if (!answer.rowsAffected) return false;
        await tx.run("UPDATE live_participants SET points = points + ? WHERE id = ?", points, participant.id);
        return true;
      });
      if (!accepted) return NextResponse.json({ error: "La question a changé. Actualise la salle." }, { status: 409 });
    } catch (error) {
      if (isDuplicateKey(error)) {
        return NextResponse.json({ error: "Ta réponse est déjà enregistrée." }, { status: 409 });
      }
      throw error;
    }
    return NextResponse.json({ accepted: true });
  }

  if (!isTeacher) return NextResponse.json({ error: "Seul l’enseignant de cette salle peut démarrer ou faire avancer la partie." }, { status: 403 });

  if (input.action === "start") {
    if (room.state !== "lobby") return NextResponse.json({ error: "Cette salle n’est plus en attente." }, { status: 409 });
    if ((await db.get("SELECT COUNT(*) AS count FROM live_participants WHERE room_id = ?", room.id) as { count: number }).count === 0) {
      return NextResponse.json({ error: "Un étudiant doit rejoindre la salle avant de commencer." }, { status: 409 });
    }
    const startedAt = Date.now();
    await db.run("UPDATE live_rooms SET state = 'active', current_index = 0, question_started_at = ?, question_seconds = ? WHERE id = ? AND state = 'lobby'", startedAt, quiz[0].seconds, room.id);
    return NextResponse.json({ started: true });
  }

  if (input.action === "advance") {
    if (room.state !== "active") return NextResponse.json({ error: "Cette partie n’est pas en cours." }, { status: 409 });
    if (room.questionStartedAt !== null && Date.now() - room.questionStartedAt < room.questionSeconds * 1000) {
      return NextResponse.json({ error: "Le temps de réponse n’est pas encore écoulé." }, { status: 409 });
    }
    if (room.currentIndex + 1 >= quiz.length) {
      await db.run("UPDATE live_rooms SET state = 'finished' WHERE id = ?", room.id);
    } else {
      await db.run("UPDATE live_rooms SET current_index = current_index + 1, question_started_at = ?, question_seconds = ? WHERE id = ? AND state = 'active' AND current_index = ?", Date.now(), quiz[room.currentIndex + 1].seconds, room.id, room.currentIndex);
    }
    return NextResponse.json({ advanced: true });
  }

  return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
}
