import type { PublicQuestion, Question } from "@/content/types";

export function publicQuestion(question: Question): PublicQuestion {
  return {
    id: question.id,
    theme: question.theme,
    kind: question.kind,
    type: question.type,
    prompt: question.prompt,
    options: question.options,
  };
}

export function scoreAnswers(
  quiz: Question[],
  answers: Record<string, string[]>,
): { score: number; maxScore: number } {
  let score = 0;
  for (const question of quiz) {
    const submitted = answers[question.id] ?? [];
    if (!Array.isArray(submitted) || submitted.some((id) => !question.options.some((option) => option.id === id))) {
      throw new Error(`Réponse invalide pour la question ${question.id}.`);
    }
    const expected = [...question.correct].sort();
    const actual = [...new Set(submitted)].sort();
    if (expected.length === actual.length && expected.every((id, index) => id === actual[index])) score += 1;
  }
  return { score, maxScore: quiz.length };
}

export function explainResults(quiz: Question[], answers: Record<string, string[]>) {
  return quiz.map((question) => {
    const correct = [...question.correct].sort();
    const submitted = [...new Set(answers[question.id] ?? [])].sort();
    return {
      id: question.id,
      correct: correct.length === submitted.length && correct.every((answer, i) => answer === submitted[i]),
      correctAnswers: correct,
      explanation: question.explanation,
    };
  });
}
