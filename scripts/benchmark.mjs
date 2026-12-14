import { createHash, randomUUID } from "node:crypto";
import autocannon from "autocannon";
import { openDatabase } from "../src/lib/database.ts";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3210";
const runSeconds = 15;
const concurrency = 100;
const userId = randomUUID();
const email = `benchmark-${userId}@example.invalid`;
const token = randomUUID() + randomUUID();
const database = await openDatabase({ migrate: true });

const now = new Date().toISOString();
await database.run(`
  INSERT INTO users(id, email, name, password_hash, role, created_at)
  VALUES (?, ?, 'Utilisateur de test', 'benchmark-only-no-password', 'student', ?)
`, userId, email, now);
await database.run("INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
  createHash("sha256").update(token).digest("hex"), userId, new Date(Date.now() + 60_000).toISOString(), now);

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
  await database.run("DELETE FROM sessions WHERE user_id = ?", userId);
  await database.run("DELETE FROM users WHERE id = ?", userId);
  await database.close();
}
