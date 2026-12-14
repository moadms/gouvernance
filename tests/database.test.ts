import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { openDatabase } from "../src/lib/database";

afterEach(() => vi.unstubAllEnvs());

it("refuse de remplacer la base Vercel par un fichier local si un secret manque", async () => {
  const dir = join(tmpdir(), `academy-missing-${crypto.randomUUID()}`);
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("TURSO_DATABASE_URL", undefined);
  vi.stubEnv("TURSO_AUTH_TOKEN", undefined);
  vi.stubEnv("ACADEMY_DATA_DIR", dir);
  await expect(openDatabase()).rejects.toThrow("TURSO_DATABASE_URL et TURSO_AUTH_TOKEN");
  vi.stubEnv("TURSO_DATABASE_URL", "libsql://example.invalid");
  await expect(openDatabase()).rejects.toThrow("TURSO_AUTH_TOKEN");
  expect(existsSync(dir)).toBe(false);
});

it("conserve les données après réouverture et annule une écriture partiellement échouée", async () => {
  const dir = mkdtempSync(join(tmpdir(), "academy-persistence-"));
  vi.stubEnv("VERCEL", undefined);
  vi.stubEnv("TURSO_DATABASE_URL", undefined);
  vi.stubEnv("TURSO_AUTH_TOKEN", undefined);
  vi.stubEnv("ACADEMY_DATA_DIR", dir);
  try {
    const first = await openDatabase();
    try {
      await first.run("INSERT INTO rate_limits VALUES ('classe', 0, 1)");
      await expect(first.write(async (tx) => {
        await tx.run("UPDATE rate_limits SET count = 2 WHERE key = 'classe'");
        await tx.run("INSERT INTO rate_limits VALUES ('classe', 0, 3)");
      })).rejects.toThrow(/UNIQUE/);
    } finally {
      first.close();
    }
    const second = await openDatabase();
    try {
      expect(await second.get("SELECT count FROM rate_limits WHERE key = 'classe'")).toMatchObject({ count: 1 });
    } finally {
      second.close();
    }
  } finally {
    rmSync(dir, { recursive: true });
  }
});
