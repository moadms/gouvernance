import type { Queries } from "./database";

const table = (definition: string) => `${definition} ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

// Les e-mails sont uniques sans tenir compte de la casse grâce à la collation utf8mb4_unicode_ci.
const statements = [
  table(`CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(16) NOT NULL DEFAULT 'student',
    created_at VARCHAR(32) NOT NULL,
    UNIQUE KEY users_email (email),
    CONSTRAINT users_role CHECK (role IN ('student', 'teacher'))
  )`),
  table(`CREATE TABLE IF NOT EXISTS sessions (
    token_hash VARCHAR(64) NOT NULL PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    expires_at VARCHAR(32) NOT NULL,
    created_at VARCHAR(32) NOT NULL,
    KEY sessions_expiry (expires_at),
    CONSTRAINT sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`),
  table(`CREATE TABLE IF NOT EXISTS progress (
    user_id VARCHAR(36) NOT NULL,
    theme_slug VARCHAR(100) NOT NULL,
    completed_at VARCHAR(32) NOT NULL,
    PRIMARY KEY (user_id, theme_slug),
    CONSTRAINT progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`),
  table(`CREATE TABLE IF NOT EXISTS attempts (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    quiz_key VARCHAR(100) NOT NULL,
    score INT NOT NULL,
    max_score INT NOT NULL,
    answers_json MEDIUMTEXT NOT NULL,
    created_at VARCHAR(32) NOT NULL,
    questions_snapshot_json MEDIUMTEXT NULL,
    KEY attempts_user_created (user_id, created_at DESC),
    KEY attempts_leaderboard (quiz_key, score DESC, created_at ASC),
    CONSTRAINT attempts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`),
  table(`CREATE TABLE IF NOT EXISTS rate_limits (
    bucket VARCHAR(64) NOT NULL PRIMARY KEY,
    window_start BIGINT NOT NULL,
    count INT NOT NULL
  )`),
  table(`CREATE TABLE IF NOT EXISTS live_rooms (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    code VARCHAR(12) NOT NULL,
    teacher_id VARCHAR(36) NOT NULL,
    state VARCHAR(16) NOT NULL,
    questions_json MEDIUMTEXT NOT NULL,
    current_index INT NOT NULL DEFAULT -1,
    question_started_at BIGINT NULL,
    question_seconds INT NOT NULL DEFAULT 25,
    created_at VARCHAR(32) NOT NULL,
    questions_snapshot_json MEDIUMTEXT NULL,
    UNIQUE KEY live_rooms_code (code),
    CONSTRAINT live_rooms_state CHECK (state IN ('lobby', 'active', 'finished')),
    CONSTRAINT live_rooms_teacher FOREIGN KEY (teacher_id) REFERENCES users(id)
  )`),
  table(`CREATE TABLE IF NOT EXISTS live_participants (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    room_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    joined_at VARCHAR(32) NOT NULL,
    points INT NOT NULL DEFAULT 0,
    UNIQUE KEY live_participants_member (room_id, user_id),
    CONSTRAINT live_participants_room FOREIGN KEY (room_id) REFERENCES live_rooms(id) ON DELETE CASCADE,
    CONSTRAINT live_participants_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`),
  table(`CREATE TABLE IF NOT EXISTS live_answers (
    participant_id VARCHAR(36) NOT NULL,
    question_id VARCHAR(255) NOT NULL,
    answer_json TEXT NOT NULL,
    points INT NOT NULL DEFAULT 0,
    answered_at BIGINT NOT NULL,
    PRIMARY KEY (participant_id, question_id),
    KEY live_answers_question (question_id, participant_id),
    CONSTRAINT live_answers_participant FOREIGN KEY (participant_id) REFERENCES live_participants(id) ON DELETE CASCADE
  )`),
  table(`CREATE TABLE IF NOT EXISTS teacher_settings (
    teacher_id VARCHAR(36) NOT NULL PRIMARY KEY,
    default_seconds INT NOT NULL DEFAULT 25,
    durations_json TEXT NULL,
    CONSTRAINT teacher_settings_teacher FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
  )`),
  table(`CREATE TABLE IF NOT EXISTS teacher_quizzes (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    teacher_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    questions_json MEDIUMTEXT NOT NULL,
    created_at VARCHAR(32) NOT NULL,
    KEY teacher_quizzes_owner (teacher_id, created_at DESC),
    CONSTRAINT teacher_quizzes_teacher FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
  )`),
  table(`CREATE TABLE IF NOT EXISTS quiz_drafts (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    quiz_key VARCHAR(100) NOT NULL,
    questions_json MEDIUMTEXT NOT NULL,
    expires_at VARCHAR(32) NOT NULL,
    KEY quiz_drafts_expiry (expires_at),
    CONSTRAINT quiz_drafts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`),
];

export async function initializeSchema(db: Queries) {
  for (const statement of statements) await db.run(statement);
}
