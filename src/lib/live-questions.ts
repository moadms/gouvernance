import { questionById } from "@/content/questions";
import { timedQuestionSchema, type TimedQuestion } from "./quiz-settings";

export function roomQuestions(idsJson: string, snapshotJson: string | null, legacySeconds: number): TimedQuestion[] {
  if (snapshotJson) return timedQuestionSchema.array().min(1).parse(JSON.parse(snapshotJson));
  const ids = JSON.parse(idsJson) as string[];
  return ids.map((id) => {
    const question = questionById(id);
    if (!question) throw new Error(`Question historique introuvable : ${id}.`);
    return { ...question, seconds: legacySeconds };
  });
}
