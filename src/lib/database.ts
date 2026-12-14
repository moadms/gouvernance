import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Transaction } from "@libsql/client";
import { createClient } from "@libsql/client/http";
import { initializeSchema } from "./database-schema";

type Param = string | number | null;
type Row = Record<string, unknown>;
type Result<T> = T | Promise<T>;

export interface Queries {
  run(sql: string, ...args: Param[]): Result<{ rowsAffected: number }>;
  all(sql: string, ...args: Param[]): Result<Row[]>;
  get(sql: string, ...args: Param[]): Result<Row | undefined>;
  script(sql: string): Result<void>;
}

interface Database extends Queries {
  write<T>(work: (tx: Queries) => Promise<T>): Promise<T>;
  close(): void;
}

function remoteDatabase(url: string, authToken: string): Database {
  const client = createClient({ url, authToken });
  const queries = (session: Pick<Transaction, "execute" | "executeMultiple">): Queries => ({
    run: (sql, ...args) => session.execute({ sql, args }),
    all: async (sql, ...args) => (await session.execute({ sql, args })).rows,
    get: async (sql, ...args) => (await session.execute({ sql, args })).rows.at(0),
    script: (sql) => session.executeMultiple(sql),
  });
  return {
    ...queries(client),
    async write(work) {
      const tx = await client.transaction("write");
      try {
        const result = await work(queries(tx));
        await tx.commit();
        return result;
      } finally {
        tx.close();
      }
    },
    close: () => client.close(),
  };
}

async function localDatabase(): Promise<Database> {
  const directory = resolve(/* turbopackIgnore: true */ process.env.ACADEMY_DATA_DIR || join(process.cwd(), "data"));
  mkdirSync(directory, { recursive: true });
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(join(directory, "academy.sqlite"));
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  const queries: Queries = {
    run: (sql, ...args) => ({ rowsAffected: Number(db.prepare(sql).run(...args).changes) }),
    all: (sql, ...args) => db.prepare(sql).all(...args),
    get: (sql, ...args) => db.prepare(sql).get(...args),
    script: (sql) => db.exec(sql),
  };
  // An awaited transaction must never share its SQLite connection with another request.
  let pending = Promise.resolve();
  function schedule<T>(operation: () => Result<T>) {
    const result = pending.then(operation);
    pending = result.then(() => {}, () => {});
    return result;
  }
  return {
    run: (sql, ...args) => schedule(() => queries.run(sql, ...args)),
    all: (sql, ...args) => schedule(() => queries.all(sql, ...args)),
    get: (sql, ...args) => schedule(() => queries.get(sql, ...args)),
    script: (sql) => schedule(() => queries.script(sql)),
    write: (work) => schedule(async () => {
      db.exec("BEGIN IMMEDIATE");
      try {
        const result = await work(queries);
        db.exec("COMMIT");
        return result;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    }),
    close: () => db.close(),
  };
}

export async function openDatabase(options: { migrate?: boolean; requireRemote?: boolean } = {}): Promise<Database> {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const token = process.env.TURSO_AUTH_TOKEN?.trim();
  const remote = Boolean(url || token || process.env.VERCEL || options.requireRemote);
  let db: Database;
  if (remote) {
    if (!url || !token) throw new Error("Base distante : configure TURSO_DATABASE_URL et TURSO_AUTH_TOKEN.");
    const address = new URL(url);
    if (!["libsql:", "https:"].includes(address.protocol) || address.search || address.username || address.password) {
      throw new Error("TURSO_DATABASE_URL doit être une URL libsql:// ou https:// sécurisée, sans identifiants ni paramètres.");
    }
    db = remoteDatabase(url, token);
  } else {
    db = await localDatabase();
  }
  try {
    if (!remote || options.migrate) await db.write(initializeSchema);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
