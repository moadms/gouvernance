import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { databaseOptions, isDuplicateKey, openDatabase } from "../src/lib/database";

describe("configuration MySQL", () => {
  it("refuse de démarrer sans DATABASE_URL, sans jamais retomber sur un fichier local", () => {
    expect(() => databaseOptions({})).toThrow("DATABASE_URL");
    expect(() => databaseOptions({ DATABASE_URL: "libsql://exemple.turso.io" })).toThrow("mysql://");
    expect(() => databaseOptions({ DATABASE_URL: "mysql://root@localhost" })).toThrow("mysql://");
  });

  it("chiffre toute base distante, accepte les mots de passe encodés et laisse le local en clair", () => {
    const remote = databaseOptions({ DATABASE_URL: "mysql://cours:p%40ss%2Fmot@db.exemple.test:3307/academy" });
    expect(remote).toMatchObject({ host: "db.exemple.test", port: 3307, user: "cours", password: "p@ss/mot", database: "academy" });
    expect(remote.ssl).toMatchObject({ rejectUnauthorized: true, minVersion: "TLSv1.2" });
    expect(databaseOptions({ DATABASE_URL: "mysql://root@127.0.0.1/academy" })).toMatchObject({ port: 3306, ssl: undefined });
    expect(databaseOptions({ DATABASE_URL: "mysql://u:p@db.exemple.test/academy?ssl-mode=DISABLED" }).ssl).toBeUndefined();
    expect(() => databaseOptions({ DATABASE_URL: "mysql://u:p@db.exemple.test/academy?multipleStatements=true" })).toThrow("ssl-mode");
    expect(() => databaseOptions({ DATABASE_URL: "mysql://u:p@db.exemple.test/academy", DATABASE_POOL_SIZE: "0" })).toThrow("DATABASE_POOL_SIZE");
  });
});

// Ces tests ont besoin d'un vrai serveur : TEST_DATABASE_URL doit viser une base MySQL jetable.
describe.skipIf(!process.env.TEST_DATABASE_URL)("MySQL de test", () => {
  it("annule une écriture partiellement échouée, garde les données après réouverture et signale les doublons", async () => {
    vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL);
    const bucket = randomUUID();
    const first = await openDatabase({ migrate: true });
    try {
      await first.run("INSERT INTO rate_limits(bucket, window_start, count) VALUES (?, 0, 1)", bucket);
      const failure = await first.write(async (tx) => {
        await tx.run("UPDATE rate_limits SET count = 2 WHERE bucket = ?", bucket);
        await tx.run("INSERT INTO rate_limits(bucket, window_start, count) VALUES (?, 0, 3)", bucket);
      }).catch((error: unknown) => error);
      expect(isDuplicateKey(failure)).toBe(true);
    } finally {
      await first.close();
    }
    const second = await openDatabase();
    try {
      expect(await second.get("SELECT count FROM rate_limits WHERE bucket = ?", bucket)).toMatchObject({ count: 1 });
      await second.run("DELETE FROM rate_limits WHERE bucket = ?", bucket);
    } finally {
      await second.close();
    }
    vi.unstubAllEnvs();
  });

  it("considère deux e-mails qui ne diffèrent que par la casse comme le même compte", async () => {
    vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL);
    const db = await openDatabase({ migrate: true });
    const email = `Casse-${randomUUID()}@exemple.test`;
    const insert = (id: string, address: string) => db.run("INSERT INTO users(id, email, name, password_hash, role, created_at) VALUES (?, ?, 'Test', 'x', 'student', ?)", id, address, new Date().toISOString());
    const id = randomUUID();
    try {
      await insert(id, email);
      expect(isDuplicateKey(await insert(randomUUID(), email.toLowerCase()).catch((error: unknown) => error))).toBe(true);
      expect(await db.get("SELECT id FROM users WHERE email = ?", email.toLowerCase())).toMatchObject({ id });
    } finally {
      await db.run("DELETE FROM users WHERE id = ?", id);
      await db.close();
      vi.unstubAllEnvs();
    }
  });
});
