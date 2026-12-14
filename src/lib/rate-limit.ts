import "server-only";

import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { getDb } from "./db";

export async function checkRateLimit(request: NextRequest, action: string, limit: number, windowMs = 60_000, userId?: string): Promise<boolean> {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "local";
  const key = createHash("sha256").update(`${action}:${userId ? `user:${userId}` : `ip:${address}`}`).digest("hex");
  const now = Date.now();
  const db = await getDb();
  // LAST_INSERT_ID(expr) mémorise le compteur sur cette connexion : lecture exacte, sans transaction.
  // MySQL évalue les affectations de gauche à droite : count lit l'ancienne fenêtre, puis window_start.
  const count = await db.session(async (connection) => {
    await connection.run(`
      INSERT INTO rate_limits(bucket, window_start, count) VALUES (?, ?, LAST_INSERT_ID(1))
      ON DUPLICATE KEY UPDATE
        count = LAST_INSERT_ID(IF(window_start <= ?, 1, count + 1)),
        window_start = IF(window_start <= ?, ?, window_start)
    `, key, now, now - windowMs, now - windowMs, now);
    return Number((await connection.get("SELECT LAST_INSERT_ID() AS count") as { count: number }).count);
  });
  if (count % 100 === 0) await db.run("DELETE FROM rate_limits WHERE window_start < ?", now - 3_600_000);
  return count <= limit;
}
