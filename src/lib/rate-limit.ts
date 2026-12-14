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
  const row = await db.get(`
    INSERT INTO rate_limits(key, window_start, count) VALUES (?, ?, 1)
    ON CONFLICT(key) DO UPDATE SET
      count = CASE WHEN window_start <= ? THEN 1 ELSE count + 1 END,
      window_start = CASE WHEN window_start <= ? THEN excluded.window_start ELSE window_start END
    RETURNING count
  `, key, now, now - windowMs, now - windowMs) as { count: number };
  if (row.count % 100 === 0) await db.run("DELETE FROM rate_limits WHERE window_start < ?", now - 3_600_000);
  return row.count <= limit;
}
