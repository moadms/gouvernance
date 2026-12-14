import { z } from "zod";
import { THEME_SLUGS, type Question } from "@/content/types";

export const DEFAULT_SECONDS = 25;
export const MIN_SECONDS = 5;
export const MAX_SECONDS = 300;
export const MAX_IMPORT_QUESTIONS = 100;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const durationSchema = z.number().int().min(MIN_SECONDS).max(MAX_SECONDS);

export interface TimedQuestion extends Question {
  seconds: number;
}

export interface TeacherQuiz {
  id: string;
  title: string;
  source: "builtin" | "excel";
  questions: TimedQuestion[];
}

export interface TeacherCatalog {
  defaultSeconds: number;
  quizzes: TeacherQuiz[];
}

export const timedQuestionSchema = z.object({
  id: z.string().min(1).max(100),
  theme: z.enum(THEME_SLUGS),
  kind: z.enum(["comprehension", "vocabulaire"]),
  type: z.enum(["single", "multiple"]),
  prompt: z.string().trim().min(10).max(600),
  options: z.array(z.object({
    id: z.enum(["a", "b", "c", "d"]),
    text: z.string().trim().min(1).max(250),
  })).length(4),
  correct: z.array(z.enum(["a", "b", "c", "d"])).min(1).max(4),
  explanation: z.string().trim().min(10).max(1500),
  seconds: durationSchema,
}).superRefine((question, context) => {
  if (new Set(question.options.map((option) => option.id)).size !== 4) {
    context.addIssue({ code: "custom", message: "Les quatre choix doivent avoir des identifiants distincts." });
  }
  if (new Set(question.options.map((option) => option.text.toLocaleLowerCase("fr"))).size !== 4) {
    context.addIssue({ code: "custom", message: "Les quatre choix doivent avoir des textes différents." });
  }
  if (new Set(question.correct).size !== question.correct.length) {
    context.addIssue({ code: "custom", message: "Une réponse correcte ne doit pas être répétée." });
  }
  if (question.type === "single" && question.correct.length !== 1) {
    context.addIssue({ code: "custom", message: "Une question unique attend exactement une réponse." });
  }
  if (question.type === "multiple" && question.correct.length < 2) {
    context.addIssue({ code: "custom", message: "Une question multiple attend au moins deux réponses." });
  }
});

export const timerUpdateSchema = z.object({
  quizId: z.string().min(1).max(100),
  defaultSeconds: durationSchema,
  durations: z.record(z.string().max(100), durationSchema),
});

export class TeacherQuizError extends Error {
  constructor(message: string, public readonly status: number = 400) {
    super(message);
  }
}
