import { notFound, redirect } from "next/navigation";
import { QuizRunner } from "@/components/quiz-runner";
import { themeBySlug, isThemeSlug } from "@/content/themes";
import { currentUser } from "@/lib/auth";

export default async function ThemeQuizPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isThemeSlug(slug)) notFound();
  const user = await currentUser();
  if (!user) redirect("/connexion");
  const theme = themeBySlug(slug);
  if (!theme) notFound();
  return <QuizRunner quizKey={slug} title={`Quiz · ${theme.shortTitle}`} backHref={`/cours/${slug}`} />;
}
