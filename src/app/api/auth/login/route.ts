import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSession,
  hashPassword,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});
const DUMMY_HASH = hashPassword("invalid-login-timing-placeholder");

export async function POST(request: NextRequest) {
  if (!(await checkRateLimit(request, "login", 8))) {
    return NextResponse.json({ error: "Trop de tentatives. Réessaie dans une minute." }, { status: 429 });
  }
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Adresse e-mail ou mot de passe invalide." }, { status: 400 });
  }
  const row = await (await getDb()).get("SELECT id, email, name, role, password_hash FROM users WHERE email = ?", parsed.data.email.toLowerCase()) as
    | { id: string; email: string; name: string; role: "student" | "teacher"; password_hash: string }
    | undefined;
  const isValid = verifyPassword(parsed.data.password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !isValid) {
    return NextResponse.json({ error: "Adresse e-mail ou mot de passe invalide." }, { status: 401 });
  }
  const token = await createSession(row.id);
  const response = NextResponse.json({ user: { id: row.id, name: row.name, role: row.role } });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
