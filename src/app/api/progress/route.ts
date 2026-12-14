import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { isThemeSlug } from "@/content/themes";

const progressSchema = z.object({ slug: z.string() });

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const rows = await (await getDb()).all("SELECT theme_slug AS slug, completed_at AS completedAt FROM progress WHERE user_id = ?", user.id) as { slug: string; completedAt: string }[];
  return NextResponse.json({ completed: rows });
}

export async function POST(request: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const parsed = progressSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isThemeSlug(parsed.data.slug)) {
    return NextResponse.json({ error: "Thème invalide." }, { status: 400 });
  }
  const completedAt = new Date().toISOString();
  await (await getDb()).run(`
    INSERT INTO progress(user_id, theme_slug, completed_at) VALUES (?, ?, ?)
    ON CONFLICT(user_id, theme_slug) DO UPDATE SET completed_at = excluded.completed_at
  `, user.id, parsed.data.slug, completedAt);
  return NextResponse.json({ slug: parsed.data.slug, completedAt });
}
