import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { QuizRunner } from "@/components/quiz-runner";

export default async function FinalQuizPage() {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  return <QuizRunner quizKey="final" title="Le défi transversal" backHref="/" />;
}
