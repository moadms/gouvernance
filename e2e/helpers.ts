import { createHash, randomBytes, randomUUID, scryptSync } from "node:crypto";
import type { Browser } from "@playwright/test";
import { openDatabase, type Queries } from "../src/lib/database";

// Les tests lisent DATABASE_URL : utiliser une base MySQL de test, jamais celle d'une classe active.
let connection: ReturnType<typeof openDatabase> | undefined;
const open = () => connection ??= openDatabase({ migrate: true });
export const database: Queries = {
  run: async (sql, ...args) => (await open()).run(sql, ...args),
  all: async (sql, ...args) => (await open()).all(sql, ...args),
  get: async (sql, ...args) => (await open()).get(sql, ...args),
};

export async function addUser(name: string, role: "student" | "teacher") {
  const id = randomUUID();
  const email = `${id}@example.invalid`;
  const token = randomBytes(32).toString("base64url");
  const salt = randomBytes(16);
  const passwordHash = `scrypt$${salt.toString("hex")}$${scryptSync("temporary-e2e-password", salt, 64).toString("hex")}`;
  const now = new Date().toISOString();
  await database.run("INSERT INTO users(id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    id, email, name, passwordHash, role, now);
  await database.run("INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    createHash("sha256").update(token).digest("hex"), id, new Date(Date.now() + 900_000).toISOString(), now);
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

export async function deleteTestUser(id: string) {
  await database.run("DELETE FROM live_rooms WHERE teacher_id = ?", id);
  await database.run("DELETE FROM users WHERE id = ?", id);
  for (const action of ["live", "live-read", "quiz-read", "quiz-submit", "teacher-import", "teacher-settings"]) {
    await database.run("DELETE FROM rate_limits WHERE bucket = ?", createHash("sha256").update(`${action}:user:${id}`).digest("hex"));
  }
}
