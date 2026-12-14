import "server-only";

import { finalQuizQuestions, questionsForTheme } from "@/content/questions";
import { legacyFinalQuizQuestions, legacyQuestions } from "@/content/legacy-questions";
import type { Question, ThemeSlug } from "@/content/types";
export { explainResults, publicQuestion, scoreAnswers } from "@/lib/quiz-scoring";

export function makeQuiz(quizKey: string): Question[] {
  if (quizKey === "final") return finalQuizQuestions();
  const match = /^theme:([a-z0-9-]+)$/.exec(quizKey);
  if (!match) return [];
  return questionsForTheme(match[1] as ThemeSlug);
}

export function makeLegacyQuiz(quizKey: string): Question[] {
  if (quizKey === "final") return legacyFinalQuizQuestions();
  return legacyQuestions.filter((question) => `theme:${question.theme}` === quizKey);
}
