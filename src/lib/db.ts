import "server-only";

import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDirectory = resolve(/* turbopackIgnore: true */ process.env.ACADEMY_DATA_DIR || join(process.cwd(), "data"));
mkdirSync(dataDirectory, { recursive: true });

type GlobalDatabase = typeof globalThis & { gouvernanceDb?: DatabaseSync };
const globalDatabase = globalThis as GlobalDatabase;

const database = globalDatabase.gouvernanceDb ?? new DatabaseSync(join(dataDirectory, "academy.sqlite"));
database.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
database.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
  CREATE TABLE IF NOT EXISTS progress (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    theme_slug TEXT NOT NULL,
    completed_at TEXT NOT NULL,
    PRIMARY KEY (user_id, theme_slug)
  );
  CREATE TABLE IF NOT EXISTS attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_key TEXT NOT NULL,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    answers_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS attempts_user_created ON attempts(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS attempts_leaderboard ON attempts(quiz_key, score DESC, created_at ASC);
  CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    window_start INTEGER NOT NULL,
    count INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS live_rooms (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    teacher_id TEXT NOT NULL REFERENCES users(id),
    state TEXT NOT NULL CHECK(state IN ('lobby', 'active', 'finished')),
    questions_json TEXT NOT NULL,
    current_index INTEGER NOT NULL DEFAULT -1,
    question_started_at INTEGER,
    question_seconds INTEGER NOT NULL DEFAULT 25,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS live_participants (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL REFERENCES live_rooms(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    UNIQUE(room_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS live_answers (
    participant_id TEXT NOT NULL REFERENCES live_participants(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    answer_json TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    answered_at INTEGER NOT NULL,
    PRIMARY KEY(participant_id, question_id)
  );
  CREATE TABLE IF NOT EXISTS teacher_settings (
    teacher_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    default_seconds INTEGER NOT NULL DEFAULT 25,
    durations_json TEXT NOT NULL DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS teacher_quizzes (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    questions_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS teacher_quizzes_owner ON teacher_quizzes(teacher_id, created_at DESC);
  CREATE TABLE IF NOT EXISTS quiz_drafts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_key TEXT NOT NULL,
    questions_json TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS quiz_drafts_expiry ON quiz_drafts(expires_at);
`);

database.exec("BEGIN IMMEDIATE");
try {
  for (const table of ["live_rooms", "attempts"]) {
    const columns = database.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    if (!columns.some((column) => column.name === "questions_snapshot_json")) {
      database.exec(`ALTER TABLE ${table} ADD COLUMN questions_snapshot_json TEXT`);
    }
  }
  database.exec("COMMIT");
} catch (error) {
  database.exec("ROLLBACK");
  throw error;
}

if (!globalDatabase.gouvernanceDb) globalDatabase.gouvernanceDb = database;

export function getDb(): DatabaseSync {
  return database;
}
