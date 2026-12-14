import { describe, expect, it } from "vitest";
import { finalQuizQuestions, questions, questionById } from "../src/content/questions";
import { legacyFinalQuizQuestions } from "../src/content/legacy-questions";
import { themes } from "../src/content/themes";
import { explainResults, publicQuestion, scoreAnswers } from "../src/lib/quiz-scoring";
import { roomQuestions } from "../src/lib/live-questions";

describe("course question bank", () => {
  it("covers all 14 themes with original questions and four options each", () => {
    expect(themes).toHaveLength(14);
    expect(questions).toHaveLength(28);
    for (const theme of themes) {
      const themeQuestions = questions.filter((question) => question.theme === theme.slug);
      expect(themeQuestions).toHaveLength(2);
      for (const question of themeQuestions) {
        expect(question.options).toHaveLength(4);
        expect(question.correct.length).toBeGreaterThan(0);
        expect(question.correct.every((answer) => question.options.some((option) => option.id === answer))).toBe(true);
      }
    }
  });

  it("builds a final quiz that samples each of the 14 themes exactly once", () => {
    const quiz = finalQuizQuestions();
    expect(quiz).toHaveLength(14);
    expect(new Set(quiz.map((question) => question.theme)).size).toBe(14);
    expect(new Set(quiz.map((question) => question.kind))).toEqual(new Set(["comprehension", "vocabulaire"]));
    expect(new Set(quiz.map((question) => question.type))).toEqual(new Set(["single", "multiple"]));
    for (const term of ["COBIT", "ITIL", "ISO"]) {
      expect(quiz.some((question) => question.kind === "vocabulaire" && question.prompt.includes(term))).toBe(true);
    }
    expect(quiz.some((question) => question.prompt.includes("ISO") && question.explanation.includes("norme"))).toBe(true);
  });

  it("does not reward a fixed answer position or systematically longer choices", () => {
    const singleQuestions = questions.filter((question) => question.type === "single");
    const positions = [0, 1, 2, 3].map((position) =>
      singleQuestions.filter((question) => question.options[position].id === question.correct[0]).length);
    expect(positions.every((count) => count >= 3 && count < singleQuestions.length / 2)).toBe(true);
    let longestCorrect = 0;
    for (const question of questions) {
      const lengths = question.options.map((option) => option.text.length);
      expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThanOrEqual(1.6);
      if (question.type === "single" && question.options.find((option) => option.id === question.correct[0])?.text.length === Math.max(...lengths)) longestCorrect++;
    }
    expect(longestCorrect).toBeLessThan(singleQuestions.length / 2);
  });

  it("accepts cloud cost ownership as a client responsibility, not physical cooling maintenance", () => {
    const cloud = questions.find((question) => question.id === "cloud-q1-v2")!;
    const costs = cloud.options.find((option) => option.text.includes("coûts"))!;
    const cooling = cloud.options.find((option) => option.text.includes("climatisation"))!;
    expect(cloud.correct).toContain(costs.id);
    expect(cloud.correct).not.toContain(cooling.id);
    expect(cloud.prompt).toContain("IaaS");
    expect(scoreAnswers([cloud], { [cloud.id]: cloud.correct }).score).toBe(1);
    expect(scoreAnswers([cloud], { [cloud.id]: [...cloud.correct, cooling.id] }).score).toBe(0);
    expect(cloud.explanation).toContain("fournisseur");
  });

  it("keeps old question identities and freezes imported room contents and timers", () => {
    const legacy = legacyFinalQuizQuestions();
    const oldRoom = roomQuestions(JSON.stringify(legacy.map((question) => question.id)), null, 25);
    oldRoom.forEach((question, index) => expect(question).toEqual({ ...legacy[index], seconds: 25 }));
    expect(questionById("si-q1")).toEqual(legacy[0]);
    const imported = { ...questions[0], id: "import-preserved", seconds: 75 };
    expect(roomQuestions("[]", JSON.stringify([imported]), 25)).toEqual([imported]);
  });

  it("does not include corrections in the question sent to the browser", () => {
    const clientQuestion = publicQuestion(questions[0]);
    expect(clientQuestion).not.toHaveProperty("correct");
    expect(clientQuestion).not.toHaveProperty("explanation");
    expect(clientQuestion.options).toHaveLength(4);
  });
});

describe("server-side quiz scoring", () => {
  const multiple = questions.find((question) => question.type === "multiple");
  const single = questions.find((question) => question.type === "single");

  it("awards one point only for the exact correct set on a multiple-choice item", () => {
    expect(multiple).toBeDefined();
    if (!multiple) return;
    expect(multiple.correct.length).toBeGreaterThan(1);
    expect(scoreAnswers([multiple], { [multiple.id]: multiple.correct })).toEqual({ score: 1, maxScore: 1 });
    expect(scoreAnswers([multiple], { [multiple.id]: [multiple.correct[0]] })).toEqual({ score: 0, maxScore: 1 });
    expect(() => scoreAnswers([multiple], { [multiple.id]: [...multiple.correct, "incorrect"] })).toThrow("Réponse invalide");
  });

  it("treats a skipped answer as incorrect and returns explanations only after scoring", () => {
    expect(single).toBeDefined();
    if (!single) return;
    expect(scoreAnswers([single], {})).toEqual({ score: 0, maxScore: 1 });
    expect(explainResults([single], {}).map((result) => result.correct)).toEqual([false]);
    expect(explainResults([single], { [single.id]: single.correct })[0].explanation).toBeTruthy();
  });

  it("rejects option IDs outside the question rather than silently accepting them", () => {
    expect(single).toBeDefined();
    if (!single) return;
    expect(() => scoreAnswers([single], { [single.id]: ["not-an-option"] })).toThrow("Réponse invalide");
  });
});
