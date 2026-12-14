import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSession,
  hashPassword,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

const signupSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});

export async function POST(request: NextRequest) {
  if (!(await checkRateLimit(request, "signup", 4))) {
    return NextResponse.json({ error: "Trop de tentatives. Réessaie dans une minute." }, { status: 429 });
  }
  const parsed = signupSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Vérifie ton nom, ton adresse e-mail et ton mot de passe (10 caractères minimum)." }, { status: 400 });
  }
  const { name, email, password } = parsed.data;
  const db = await getDb();
  const id = randomUUID();
  try {
    await db.run("INSERT INTO users(id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'student', ?)", id, email.toLowerCase(), name, hashPassword(password), new Date().toISOString());
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "Un compte utilise déjà cette adresse e-mail." }, { status: 409 });
    }
    throw error;
  }
  const token = await createSession(id);
  const response = NextResponse.json({ user: { id, name, role: "student" } }, { status: 201 });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
