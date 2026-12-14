import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";
import { performance } from "node:perf_hooks";
import { quizTemplate } from "../src/lib/excel-quiz";
import type { TeacherCatalog, TimedQuestion } from "../src/lib/quiz-settings";

const baseUrl = process.env.BASE_URL;
const dataDirectory = process.env.ACADEMY_DATA_DIR;
assert(baseUrl && dataDirectory, "Définis BASE_URL et ACADEMY_DATA_DIR pour un serveur et une base de test séparés.");
const target = new URL(baseUrl);
assert(["127.0.0.1", "localhost", "[::1]"].includes(target.hostname) && target.protocol === "http:" && target.port && target.port !== "3210", "Le benchmark refuse le serveur principal 3210 et tout hôte distant.");
assert(resolve(dataDirectory).startsWith(resolve("artifacts") + sep), "La base de test doit être dans un sous-dossier dédié de artifacts, jamais dans data.");

const databasePath = resolve(dataDirectory, "academy.sqlite");
assert(existsSync(databasePath), "Démarre le serveur de test pour initialiser sa base avant la mesure.");
const db = new DatabaseSync(databasePath);
db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
const participantCount = 100;
const pollingMs = 1800;
const maximumRequests = 100;
const started = performance.now();
const deadline = Date.now() + 90_000;
const measurements: { phase: string; ms: number; status: number }[] = [];
const failures: string[] = [];
const users: { id: string; token: string; name: string }[] = [];
let polling = false;
let pollers: Promise<void>[] = [];
let inFlight = 0;
let peakInFlight = 0;
let verifiedScores = 0;
let coherentClients = 0;
let passed = false;
const waiting: (() => void)[] = [];
const observed = new Map<number, { state: string; index: number }>();

function acquire(): Promise<void> {
  return new Promise((ready) => {
    if (inFlight < maximumRequests) {
      inFlight++;
      peakInFlight = Math.max(peakInFlight, inFlight);
      ready();
    } else waiting.push(ready);
  });
}

function release() {
  const next = waiting.shift();
  if (next) next();
  else inFlight--;
}

async function api<T>(token: string, path: string, phase: string, init: RequestInit = {}): Promise<T> {
  await acquire();
  const begin = performance.now();
  let status = 0;
  try {
    assert(Date.now() < deadline, "Limite globale de 90 secondes atteinte.");
    const headers = new Headers(init.headers);
    headers.set("Cookie", `academy_session=${token}`);
    const response = await fetch(new URL(path, target), {
      ...init, headers, signal: AbortSignal.timeout(Math.min(10_000, deadline - Date.now())),
    });
    status = response.status;
    const body = await response.json();
    assert(response.ok, `${phase} : HTTP ${status} ${body.error ?? ""}`);
    return body as T;
  } catch (error) {
    failures.push(error instanceof Error ? error.message : String(error));
    throw error;
  } finally {
    measurements.push({ phase, status, ms: performance.now() - begin });
    release();
  }
}

function json(method: string, body: object): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

function fixture(name: string, role: "teacher" | "student") {
  const user = { id: randomUUID(), token: randomBytes(32).toString("base64url"), name };
  const now = new Date().toISOString();
  db.prepare("INSERT INTO users(id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(user.id, `${user.id}@load-test.invalid`, name, "load-test-no-password-login", role, now);
  db.prepare("INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .run(createHash("sha256").update(user.token).digest("hex"), user.id, new Date(Date.now() + 180_000).toISOString(), now);
  users.push(user);
  return user;
}

async function forStudents(students: typeof users, action: (student: typeof users[number], index: number) => Promise<void>) {
  let next = 0;
  const results = await Promise.allSettled(Array.from({ length: 20 }, async () => {
    while (next < students.length) {
      const index = next++;
      await action(students[index], index);
    }
  }));
  const rejected = results.find((result) => result.status === "rejected");
  if (rejected?.status === "rejected") throw rejected.reason;
}

interface LiveState {
  room: { state: string; currentIndex: number; questionCount: number; questionSeconds: number };
  participants: { name: string; alias: string; isYou: boolean }[];
  answeredCount: number;
  currentQuestion: { id: string; correct?: unknown; explanation?: unknown } | null;
  standings: { rank: number; name: string; points: number; isYou: boolean }[];
  corrections: unknown[];
}

async function observeEveryone(state: string, index: number) {
  const until = Math.min(deadline, Date.now() + 7000);
  while (Date.now() < until) {
    if (observed.size === participantCount && [...observed.values()].every((item) => item.state === state && item.index === index)) return;
    await sleep(50);
  }
  throw new Error(`Les ${participantCount} clients n'ont pas tous observé ${state}, question ${index + 1}.`);
}

try {
  const teacher = fixture("Enseignant charge isolée", "teacher");
  const students = Array.from({ length: participantCount }, (_, index) => fixture(`Test classe ${String(index + 1).padStart(3, "0")}`, "student"));
  const form = new FormData();
  form.set("title", "Mesure live isolée");
  form.set("file", new Blob([new Uint8Array(await quizTemplate())], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "charge.xlsx");
  const imported = await api<{ quizId: string; catalog: TeacherCatalog }>(teacher.token, "/api/teacher/import", "import", { method: "POST", body: form });
  const quiz = imported.catalog.quizzes.find((item) => item.id === imported.quizId)!;
  assert.equal(quiz.questions.length, 2);
  const questions: TimedQuestion[] = quiz.questions.map((question, index) => ({ ...question, seconds: index === 0 ? 15 : 10 }));
  await api(teacher.token, "/api/teacher/quizzes", "settings", json("PATCH", {
    quizId: quiz.id, defaultSeconds: 15,
    durations: Object.fromEntries(questions.map((question) => [question.id, question.seconds])),
  }));
  const { code } = await api<{ code: string }>(teacher.token, "/api/live", "create", json("POST", { action: "create", quizId: quiz.id }));
  await forStudents(students, async (student) => { await api(student.token, "/api/live", "join", json("POST", { action: "join", code })); });
  const lobby = await api<LiveState>(teacher.token, `/api/live?code=${code}`, "lobby");
  assert.equal(lobby.participants.length, participantCount);

  polling = true;
  pollers = students.map(async (student, index) => {
    await sleep(index * pollingMs / participantCount);
    while (polling && Date.now() < deadline) {
      const tick = performance.now();
      try {
        const state = await api<LiveState>(student.token, `/api/live?code=${code}`, "poll");
        assert.equal(state.participants.length, participantCount);
        if (state.room.state === "active") {
          assert(state.currentQuestion);
          assert.equal(state.currentQuestion.correct, undefined);
          assert.equal(state.currentQuestion.explanation, undefined);
          assert.equal(state.corrections.length, 0);
        }
        observed.set(index, { state: state.room.state, index: state.room.currentIndex });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!failures.includes(message)) failures.push(message);
      }
      await sleep(Math.max(0, pollingMs - (performance.now() - tick)));
    }
  });
  await observeEveryone("lobby", -1);
  await api(teacher.token, "/api/live", "start", json("POST", { action: "start", code }));

  const expectedTotals = new Map<string, number>(students.map((student) => [student.id, 0]));
  for (const [index, question] of questions.entries()) {
    await observeEveryone("active", index);
    const timing = db.prepare("SELECT question_started_at AS start, question_seconds AS seconds FROM live_rooms WHERE code = ?")
      .get(code) as { start: number; seconds: number };
    assert.equal(timing.seconds, question.seconds);
    await forStudents(students, async (student, studentIndex) => {
      const correct = studentIndex % 5 !== 0;
      const answers = correct ? question.correct : question.type === "multiple"
        ? [question.correct[0]]
        : [question.options.find((option) => !question.correct.includes(option.id))!.id];
      await api(student.token, "/api/live", "answer", json("POST", { action: "answer", code, questionId: question.id, answers }));
      const stored = db.prepare(`
        SELECT live_answers.points, live_answers.answered_at AS answeredAt
        FROM live_answers JOIN live_participants ON live_participants.id = live_answers.participant_id
        JOIN live_rooms ON live_rooms.id = live_participants.room_id
        WHERE live_participants.user_id = ? AND live_rooms.code = ? AND live_answers.question_id = ?
      `).get(student.id, code, question.id) as { points: number; answeredAt: number };
      const expected = correct ? 1000 + Math.round(500 * (timing.seconds * 1000 - (stored.answeredAt - timing.start)) / (timing.seconds * 1000)) : 0;
      assert.equal(stored.points, expected, "Le bonus doit correspondre à l'heure validée par le serveur.");
      expectedTotals.set(student.id, expectedTotals.get(student.id)! + expected);
      verifiedScores++;
    });
    const answered = await api<LiveState>(teacher.token, `/api/live?code=${code}`, "answers-state");
    assert.equal(answered.answeredCount, participantCount);
    await sleep(Math.max(0, timing.start + timing.seconds * 1000 + 60 - Date.now()));
    await api(teacher.token, "/api/live", "advance", json("POST", { action: "advance", code }));
  }
  await observeEveryone("finished", 1);
  const results = await api<LiveState>(teacher.token, `/api/live?code=${code}`, "results");
  assert.equal(results.room.state, "finished");
  assert.equal(results.standings.length, participantCount);
  assert.equal(results.corrections.length, 2);
  for (const [index, standing] of results.standings.entries()) {
    const student = students.find((item) => item.name === standing.name)!;
    assert.equal(standing.points, expectedTotals.get(student.id));
    assert.equal(standing.rank, index + 1);
    if (index) assert(results.standings[index - 1].points >= standing.points);
  }
  await forStudents(students, async (student) => {
    const result = await api<LiveState>(student.token, `/api/live?code=${code}`, "client-results");
    assert.deepEqual(result.standings.map(({ rank, name, points }) => ({ rank, name, points })), results.standings.map(({ rank, name, points }) => ({ rank, name, points })));
    assert.equal(result.standings.filter((item) => item.isYou).length, 1);
    coherentClients++;
  });
  assert.equal(failures.length, 0, failures.join("\n"));
  passed = true;
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (!failures.includes(message)) failures.push(message);
  process.exitCode = 1;
} finally {
  polling = false;
  await Promise.allSettled(pollers);
  if (failures.length) {
    passed = false;
    process.exitCode = 1;
  }
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const user of users) {
      db.prepare("DELETE FROM live_rooms WHERE teacher_id = ?").run(user.id);
      db.prepare("DELETE FROM users WHERE id = ?").run(user.id);
      for (const action of ["live", "live-read", "teacher-import", "teacher-settings"]) {
        db.prepare("DELETE FROM rate_limits WHERE key = ?").run(createHash("sha256").update(`${action}:user:${user.id}`).digest("hex"));
      }
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  db.close();
  const summarize = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b);
    const percentile = (fraction: number) => Math.round((sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)] ?? 0) * 100) / 100;
    return { requests: sorted.length, p50Ms: percentile(.5), p95Ms: percentile(.95), p99Ms: percentile(.99), maxMs: percentile(1) };
  };
  const report = {
    passed, target: target.origin, isolatedDatabase: true, participants: participantCount,
    pollingIntervalMs: pollingMs, requestConcurrencyLimit: maximumRequests, peakInFlight,
    durationSeconds: Math.round((performance.now() - started) / 10) / 100,
    requests: measurements.length,
    failedHttpRequests: measurements.filter((sample) => sample.status < 200 || sample.status >= 300).length,
    verifiedAnswers: verifiedScores, consistentFinalClients: coherentClients,
    latency: summarize(measurements.map((sample) => sample.ms)),
    phases: Object.fromEntries([...new Set(measurements.map((sample) => sample.phase))].map((phase) => [phase, summarize(measurements.filter((sample) => sample.phase === phase).map((sample) => sample.ms))])),
    failures, fixtureUsersRemoved: users.length,
    scope: "Un enseignant et 100 sessions sur une base isolée ; deux questions (unique/multiple), pas une garantie de production.",
  };
  mkdirSync("artifacts", { recursive: true });
  writeFileSync("artifacts/live-benchmark.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
