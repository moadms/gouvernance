import { createHash, randomBytes, randomUUID, scryptSync } from "node:crypto";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Browser } from "@playwright/test";

export const database = new DatabaseSync(join(process.env.ACADEMY_DATA_DIR || "data", "academy.sqlite"));
database.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");

export function addUser(name: string, role: "student" | "teacher") {
  const id = randomUUID();
  const email = `${id}@example.invalid`;
  const token = randomBytes(32).toString("base64url");
  const salt = randomBytes(16);
  const passwordHash = `scrypt$${salt.toString("hex")}$${scryptSync("temporary-e2e-password", salt, 64).toString("hex")}`;
  const now = new Date().toISOString();
  database.prepare("INSERT INTO users(id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(id, email, name, passwordHash, role, now);
  database.prepare("INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .run(createHash("sha256").update(token).digest("hex"), id, new Date(Date.now() + 900_000).toISOString(), now);
  return { id, name, email, token };
}

export async function authenticatedContext(browser: Browser, token: string, baseURL: string) {
  return browser.newContext({
    baseURL,
    storageState: {
      cookies: [{
        name: "academy_session", value: token, domain: new URL(baseURL).hostname,
        path: "/", expires: -1, httpOnly: true, secure: false, sameSite: "Lax",
      }],
      origins: [],
    },
  });
}

export function deleteTestUser(id: string) {
  database.prepare("DELETE FROM live_rooms WHERE teacher_id = ?").run(id);
  database.prepare("DELETE FROM users WHERE id = ?").run(id);
  for (const action of ["live", "live-read", "quiz-read", "quiz-submit", "teacher-import", "teacher-settings"]) {
    database.prepare("DELETE FROM rate_limits WHERE key = ?")
      .run(createHash("sha256").update(`${action}:user:${id}`).digest("hex"));
  }
}
