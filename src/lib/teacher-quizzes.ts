import "server-only";

import { randomUUID } from "node:crypto";
import { finalQuizQuestions } from "@/content/questions";
import { getDb } from "./db";
import {
  DEFAULT_SECONDS, TeacherQuizError, timedQuestionSchema,
  type TeacherCatalog, type TeacherQuiz, type TimedQuestion,
} from "./quiz-settings";

export function teacherCatalog(teacherId: string): TeacherCatalog {
  const db = getDb();
  const settings = db.prepare("SELECT default_seconds AS seconds, durations_json AS durations FROM teacher_settings WHERE teacher_id = ?")
    .get(teacherId) as { seconds: number; durations: string } | undefined;
  const defaultSeconds = settings?.seconds ?? DEFAULT_SECONDS;
  const durations = JSON.parse(settings?.durations ?? "{}") as Record<string, number>;
  const imported = db.prepare("SELECT id, title, questions_json AS questions FROM teacher_quizzes WHERE teacher_id = ? ORDER BY created_at DESC, id")
    .all(teacherId) as { id: string; title: string; questions: string }[];
  const quizzes: TeacherQuiz[] = [{
    id: "builtin",
    title: "Défi transversal · 14 thèmes",
    source: "builtin",
    questions: finalQuizQuestions().map((question) => ({
      ...question,
      seconds: durations[question.id] ?? defaultSeconds,
    })),
  }, ...imported.map((quiz): TeacherQuiz => ({
    id: quiz.id,
    title: quiz.title,
    source: "excel",
    questions: timedQuestionSchema.array().parse(JSON.parse(quiz.questions)),
  }))];
  return { defaultSeconds, quizzes };
}

export function teacherQuiz(teacherId: string, quizId = "builtin"): TeacherQuiz {
  const quiz = teacherCatalog(teacherId).quizzes.find((item) => item.id === quizId);
  if (!quiz) throw new TeacherQuizError("Questionnaire introuvable dans ton espace enseignant.", 404);
  return quiz;
}

export function saveQuizTimers(teacherId: string, quizId: string, defaultSeconds: number, durations: Record<string, number>) {
  const quiz = teacherQuiz(teacherId, quizId);
  if (Object.keys(durations).length !== quiz.questions.length ||
      quiz.questions.some((question) => !Object.hasOwn(durations, question.id))) {
    throw new TeacherQuizError("Indique une durée pour chaque question du questionnaire sélectionné.");
  }
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(`
      INSERT INTO teacher_settings(teacher_id, default_seconds) VALUES (?, ?)
      ON CONFLICT(teacher_id) DO UPDATE SET default_seconds = excluded.default_seconds
    `).run(teacherId, defaultSeconds);
    if (quizId === "builtin") {
      db.prepare("UPDATE teacher_settings SET durations_json = ? WHERE teacher_id = ?")
        .run(JSON.stringify(durations), teacherId);
    } else {
      db.prepare("UPDATE teacher_quizzes SET questions_json = ? WHERE id = ? AND teacher_id = ?")
        .run(JSON.stringify(quiz.questions.map((question) => ({ ...question, seconds: durations[question.id] }))), quizId, teacherId);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function importTeacherQuiz(teacherId: string, title: string, questions: TimedQuestion[]): string {
  const id = randomUUID();
  getDb().prepare("INSERT INTO teacher_quizzes(id, teacher_id, title, questions_json, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(id, teacherId, title, JSON.stringify(questions), new Date().toISOString());
  return id;
}
