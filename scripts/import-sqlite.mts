import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { isDuplicateKey, openDatabase } from "../src/lib/database";

// Ordre imposé par les clés étrangères. Les sessions, tentatives en cours et compteurs
// de limitation sont volontairement ignorés : chacun se reconnecte avec son mot de passe.
const tables: [string, string[]][] = [
  ["users", ["id", "email", "name", "password_hash", "role", "created_at"]],
  ["progress", ["user_id", "theme_slug", "completed_at"]],
  ["attempts", ["id", "user_id", "quiz_key", "score", "max_score", "answers_json", "created_at", "questions_snapshot_json"]],
  ["live_rooms", ["id", "code", "teacher_id", "state", "questions_json", "current_index", "question_started_at", "question_seconds", "created_at", "questions_snapshot_json"]],
  ["live_participants", ["id", "room_id", "user_id", "joined_at", "points"]],
  ["live_answers", ["participant_id", "question_id", "answer_json", "points", "answered_at"]],
  ["teacher_settings", ["teacher_id", "default_seconds", "durations_json"]],
  ["teacher_quizzes", ["id", "teacher_id", "title", "questions_json", "created_at"]],
];

const source = resolve(process.argv[2] ?? "data/academy.sqlite");
if (!existsSync(source)) throw new Error(`Fichier SQLite introuvable : ${source}`);
const legacy = new DatabaseSync(source, { readOnly: true });
const db = await openDatabase({ migrate: true });

try {
  await db.write(async (tx) => {
    for (const [table, wanted] of tables) {
      const present = new Set((legacy.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((column) => column.name));
      const columns = wanted.filter((column) => present.has(column));
      if (!columns.length) continue;
      const insert = `INSERT INTO ${table}(${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`;
      let copied = 0;
      let existing = 0;
      for (const row of legacy.prepare(`SELECT ${columns.join(", ")} FROM ${table}`).all() as Record<string, string | number | null>[]) {
        try {
          await tx.run(insert, ...columns.map((column) => row[column]));
          copied++;
        } catch (error) {
          if (!isDuplicateKey(error)) throw error;
          existing++;
        }
      }
      console.log(`${table} : ${copied} copiée(s), ${existing} déjà présente(s)`);
    }
  });
  console.log("Import terminé. Le fichier SQLite d’origine n’a pas été modifié.");
} finally {
  legacy.close();
  await db.close();
}
