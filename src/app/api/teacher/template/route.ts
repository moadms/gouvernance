import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { quizTemplate } from "@/lib/excel-quiz";

export const runtime = "nodejs";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "teacher") return NextResponse.json({ error: "Accès réservé aux enseignants." }, { status: 403 });
  return new NextResponse(new Uint8Array(await quizTemplate()), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="modele-qcm-gouvernance.xlsx"',
      "Cache-Control": "private, no-store",
    },
  });
}
