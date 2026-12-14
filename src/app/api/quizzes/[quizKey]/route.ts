import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser, publicUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { explainResults, makeLegacyQuiz, makeQuiz, publicQuestion, scoreAnswers } from "@/lib/quiz";
import { isThemeSlug } from "@/content/themes";
import type { Question } from "@/content/types";

const submitSchema = z.object({
  attemptId: z.string().uuid(),
  edition: z.literal("v2").optional(),
  answers: z.record(z.string(), z.array(z.string()).max(4)),
});

function getQuiz(routeKey: string) {
  if (routeKey === "final") return { key: "final", questions: makeQuiz("final") };
  if (isThemeSlug(routeKey)) return { key: `theme:${routeKey}`, questions: makeQuiz(`theme:${routeKey}`) };
  return null;
}

type QuizRouteContext = { params: Promise<{ quizKey: string }> };

export async function GET(request: NextRequest, context: QuizRouteContext) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connecte-toi pour accéder au questionnaire." }, { status: 401 });
  if (!checkRateLimit(request, "quiz-read", 60, 60_000, user.id)) {
    return NextResponse.json({ error: "Trop de questionnaires ouverts. Réessaie dans une minute." }, { status: 429 });
  }
  const { quizKey } = await context.params;
  const quiz = getQuiz(quizKey);
  if (!quiz || quiz.questions.length === 0) return NextResponse.json({ error: "Questionnaire introuvable." }, { status: 404 });
  const attemptId = randomUUID();
  const now = new Date();
  const db = getDb();
  db.prepare("DELETE FROM quiz_drafts WHERE expires_at < ?").run(now.toISOString());
  db.prepare("INSERT INTO quiz_drafts(id, user_id, quiz_key, questions_json, expires_at) VALUES (?, ?, ?, ?, ?)")
    .run(attemptId, user.id, quiz.key, JSON.stringify(quiz.questions), new Date(now.getTime() + 86_400_000).toISOString());
  return NextResponse.json({
    attemptId,
    quizKey: quiz.key,
    questions: quiz.questions.map(publicQuestion),
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest, context: QuizRouteContext) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connecte-toi pour envoyer tes réponses." }, { status: 401 });
  if (!checkRateLimit(request, "quiz-submit", 12, 60_000, user.id)) {
    return NextResponse.json({ error: "Trop de tentatives. Réessaie dans une minute." }, { status: 429 });
  }
  const { quizKey } = await context.params;
  const quiz = getQuiz(quizKey);
  if (!quiz || quiz.questions.length === 0) return NextResponse.json({ error: "Questionnaire introuvable." }, { status: 404 });
  const parsed = submitSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Réponses invalides." }, { status: 400 });
  const { attemptId, answers } = parsed.data;

  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const previous = db.prepare("SELECT score, max_score, answers_json, created_at, questions_snapshot_json FROM attempts WHERE id = ? AND user_id = ? AND quiz_key = ?")
      .get(attemptId, user.id, quiz.key) as { score: number; max_score: number; answers_json: string; created_at: string; questions_snapshot_json: string | null } | undefined;
    if (previous) {
      db.exec("COMMIT");
      const previousAnswers = JSON.parse(previous.answers_json) as Record<string, string[]>;
      return NextResponse.json({
        score: previous.score,
        maxScore: previous.max_score,
        results: explainResults(previous.questions_snapshot_json ? JSON.parse(previous.questions_snapshot_json) as Question[] : makeLegacyQuiz(quiz.key), previousAnswers),
        createdAt: previous.created_at,
        user: publicUser(user),
        duplicate: true,
      });
    }

    const draft = db.prepare("SELECT questions_json FROM quiz_drafts WHERE id = ? AND user_id = ? AND quiz_key = ? AND expires_at > ?")
      .get(attemptId, user.id, quiz.key, new Date().toISOString()) as { questions_json: string } | undefined;
    if (!draft && (parsed.data.edition === "v2" || db.prepare("SELECT 1 FROM quiz_drafts WHERE id = ?").get(attemptId))) {
      db.exec("ROLLBACK");
      return NextResponse.json({ error: "Cette tentative a expiré ou n'appartient pas à ton compte. Recharge la page." }, { status: 409 });
    }
    const frozenQuestions: Question[] = draft ? JSON.parse(draft.questions_json) : makeLegacyQuiz(quiz.key);
    if (Object.keys(answers).some((id) => !frozenQuestions.some((question) => question.id === id))) {
      db.exec("ROLLBACK");
      return NextResponse.json({ error: "Cette tentative a expiré ou ne correspond pas au questionnaire. Recharge la page." }, { status: 409 });
    }
    const result = scoreAnswers(frozenQuestions, answers);
    const createdAt = new Date().toISOString();
    db.prepare("INSERT INTO attempts(id, user_id, quiz_key, score, max_score, answers_json, created_at, questions_snapshot_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(attemptId, user.id, quiz.key, result.score, result.maxScore, JSON.stringify(answers), createdAt, JSON.stringify(frozenQuestions));
    db.prepare("DELETE FROM quiz_drafts WHERE id = ? AND user_id = ?").run(attemptId, user.id);
    db.exec("COMMIT");
    return NextResponse.json({
      ...result,
      results: explainResults(frozenQuestions, answers),
      createdAt,
      user: publicUser(user),
      duplicate: false,
    }, { status: 201 });
  } catch (error) {
    db.exec("ROLLBACK");
    if (error instanceof Error && error.message.startsWith("Réponse invalide")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "Cette tentative a déjà été enregistrée." }, { status: 409 });
    }
    throw error;
  }
}
