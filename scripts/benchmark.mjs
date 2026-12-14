import { createHash, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import autocannon from "autocannon";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3210";
const runSeconds = 15;
const concurrency = 100;
const userId = randomUUID();
const email = `benchmark-${userId}@example.invalid`;
const token = randomUUID() + randomUUID();
const database = new DatabaseSync(new URL("../data/academy.sqlite", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"));

database.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
database.prepare(`
  INSERT INTO users(id, email, name, password_hash, role, created_at)
  VALUES (?, ?, 'Utilisateur de test', 'benchmark-only-no-password', 'student', ?)
`).run(userId, email, new Date().toISOString());
database.prepare("INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
  .run(createHash("sha256").update(token).digest("hex"), userId, new Date(Date.now() + 60_000).toISOString(), new Date().toISOString());

try {
  const warmup = await fetch(`${baseUrl}/api/dashboard`, { headers: { Cookie: `academy_session=${token}` } });
  if (!warmup.ok) throw new Error(`Le serveur a répondu ${warmup.status} à l’échauffement.`);
  const result = await new Promise((resolve, reject) => {
    autocannon({
      url: `${baseUrl}/api/dashboard`,
      method: "GET",
      connections: concurrency,
      duration: runSeconds,
      pipelining: 1,
      headers: { Cookie: `academy_session=${token}` },
      title: "Gouvernance Academy · GET /api/dashboard · sessions authentifiées",
    }, (error, stats) => error ? reject(error) : resolve(stats));
  });
  const output = {
    target: `${baseUrl}/api/dashboard`,
    connections: concurrency,
    durationSeconds: runSeconds,
    requests: result.requests,
    latencyMs: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    non2xx: result.non2xx,
    bytes: result.throughput,
  };
  console.log(JSON.stringify(output, null, 2));
  if (result.errors || result.timeouts || result.non2xx) process.exitCode = 1;
} finally {
  database.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  database.prepare("DELETE FROM users WHERE id = ?").run(userId);
  database.close();
}
