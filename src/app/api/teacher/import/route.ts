import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { parseQuizWorkbook, QuizImportError } from "@/lib/excel-quiz";
import { MAX_UPLOAD_BYTES } from "@/lib/quiz-settings";
import { checkRateLimit } from "@/lib/rate-limit";
import { importTeacherQuiz, teacherCatalog } from "@/lib/teacher-quizzes";

export const runtime = "nodejs";

async function boundedForm(request: NextRequest): Promise<FormData> {
  const limit = MAX_UPLOAD_BYTES + 64 * 1024;
  const reader = request.body?.getReader();
  if (!reader) throw new QuizImportError(["Sélectionne un fichier Excel à importer."]);
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new QuizImportError(["La requête dépasse la limite autorisée. Utilise un fichier de 2 Mo maximum."], 413);
    }
    chunks.push(value);
  }
  try {
    return await new Response(new Uint8Array(Buffer.concat(chunks)), {
      headers: { "Content-Type": request.headers.get("content-type") ?? "" },
    }).formData();
  } catch {
    throw new QuizImportError(["L'envoi du fichier est invalide. Sélectionne à nouveau ton fichier Excel."]);
  }
}

export async function POST(request: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "teacher") return NextResponse.json({ error: "Accès réservé aux enseignants." }, { status: 403 });
  if (!(await checkRateLimit(request, "teacher-import", 5, 60_000, user.id))) {
    return NextResponse.json({ error: "Cinq imports par minute maximum. Patiente avant de réessayer." }, { status: 429 });
  }
  try {
    const form = await boundedForm(request);
    const file = form.get("file");
    const title = z.string().trim().min(3).max(100).safeParse(form.get("title"));
    if (!title.success) throw new QuizImportError(["Le titre du questionnaire doit contenir entre 3 et 100 caractères."]);
    if (!file || typeof file === "string" || !file.name.toLowerCase().endsWith(".xlsx")) {
      throw new QuizImportError(["Sélectionne un fichier .xlsx. Les anciens fichiers .xls ne sont pas acceptés."]);
    }
    if (file.size > MAX_UPLOAD_BYTES) throw new QuizImportError(["Le fichier dépasse la limite de 2 Mo."], 413);
    const questions = await parseQuizWorkbook(new Uint8Array(await file.arrayBuffer()), (await teacherCatalog(user.id)).defaultSeconds);
    const quizId = await importTeacherQuiz(user.id, title.data, questions);
    return NextResponse.json({ quizId, count: questions.length, catalog: await teacherCatalog(user.id) }, { status: 201 });
  } catch (error) {
    if (error instanceof QuizImportError) {
      return NextResponse.json({ error: error.message, issues: error.issues }, { status: error.status });
    }
    throw error;
  }
}
