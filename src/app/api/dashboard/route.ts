import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { currentUser, publicUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const db = getDb();
  const progress = db.prepare("SELECT theme_slug AS slug FROM progress WHERE user_id = ?")
    .all(user.id) as { slug: string }[];
  const attempts = db.prepare(`
    SELECT quiz_key AS quizKey, score, max_score AS maxScore, created_at AS createdAt
    FROM attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 20
  `).all(user.id) as { quizKey: string; score: number; maxScore: number; createdAt: string }[];
  const leaderboard = db.prepare(`
    WITH ranked AS (
      SELECT user_id, score, max_score, created_at,
        ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY score DESC, created_at ASC) AS best
      FROM attempts WHERE quiz_key = 'final'
    )
    SELECT user_id AS userId, score, max_score AS maxScore
    FROM ranked WHERE best = 1 ORDER BY score DESC, created_at ASC LIMIT 10
  `).all() as { userId: string; score: number; maxScore: number }[];
  const publicLeaderboard = leaderboard.map((row, index) => ({
    rank: index + 1,
    alias: `Apprenant ${createHash("sha256").update(row.userId).digest("hex").slice(0, 4).toUpperCase()}`,
    score: row.score,
    maxScore: row.maxScore,
    isYou: row.userId === user.id,
  }));
  return NextResponse.json({
    user: publicUser(user),
    progress: { completed: progress.length },
    attempts,
    leaderboard: publicLeaderboard,
  });
}
