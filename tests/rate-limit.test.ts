import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { openDatabase, type Database } from "../src/lib/database";

vi.mock("server-only", () => ({}));

let db: Database;
vi.mock("../src/lib/db", () => ({ getDb: () => db }));

const request = new NextRequest("http://localhost/api/test", { headers: { "x-forwarded-for": "203.0.113.9" } });

// Nécessite un vrai MySQL jetable : TEST_DATABASE_URL.
describe.skipIf(!process.env.TEST_DATABASE_URL)("limiteur de débit MySQL", () => {
  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL);
    db = await openDatabase({ migrate: true });
  });
  afterAll(async () => {
    await db.close();
    vi.unstubAllEnvs();
  });

  it("refuse la requête qui dépasse la limite et ne mélange pas les utilisateurs", async () => {
    const { checkRateLimit } = await import("../src/lib/rate-limit");
    const user = randomUUID();
    const results = [];
    for (let attempt = 0; attempt < 5; attempt++) results.push(await checkRateLimit(request, "test", 3, 60_000, user));
    expect(results).toEqual([true, true, true, false, false]);
    expect(await checkRateLimit(request, "test", 3, 60_000, randomUUID())).toBe(true);
  });

  it("repart de 1 quand la fenêtre est écoulée", async () => {
    const { checkRateLimit } = await import("../src/lib/rate-limit");
    const user = randomUUID();
    expect(await checkRateLimit(request, "fenetre", 1, 40, user)).toBe(true);
    expect(await checkRateLimit(request, "fenetre", 1, 40, user)).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(await checkRateLimit(request, "fenetre", 1, 40, user)).toBe(true);
  });

  it("compte exactement les appels simultanés", async () => {
    const { checkRateLimit } = await import("../src/lib/rate-limit");
    const user = randomUUID();
    const results = await Promise.all(Array.from({ length: 30 }, () => checkRateLimit(request, "parallele", 12, 60_000, user)));
    expect(results.filter(Boolean)).toHaveLength(12);
  });
});
