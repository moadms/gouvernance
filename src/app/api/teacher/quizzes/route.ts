import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { TeacherQuizError, timerUpdateSchema } from "@/lib/quiz-settings";
import { saveQuizTimers, teacherCatalog } from "@/lib/teacher-quizzes";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "teacher") return NextResponse.json({ error: "Accès réservé aux enseignants." }, { status: 403 });
  return NextResponse.json(await teacherCatalog(user.id), { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "teacher") return NextResponse.json({ error: "Accès réservé aux enseignants." }, { status: 403 });
  if (!(await checkRateLimit(request, "teacher-settings", 30, 60_000, user.id))) {
    return NextResponse.json({ error: "Trop de modifications. Réessaie dans une minute." }, { status: 429 });
  }
  const parsed = timerUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choisis des durées entières entre 5 et 300 secondes pour toutes les questions." }, { status: 400 });
  try {
    await saveQuizTimers(user.id, parsed.data.quizId, parsed.data.defaultSeconds, parsed.data.durations);
    return NextResponse.json(await teacherCatalog(user.id));
  } catch (error) {
    if (error instanceof TeacherQuizError) return NextResponse.json({ error: error.message }, { status: error.status });
    throw error;
  }
}
