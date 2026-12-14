import { createPool, type Pool, type PoolConnection, type PoolOptions, type ResultSetHeader } from "mysql2/promise";
import { initializeSchema } from "./database-schema";

type Param = string | number | null;
type Row = Record<string, unknown>;
type Executor = Pool | PoolConnection;

export interface Queries {
  run(sql: string, ...args: Param[]): Promise<{ rowsAffected: number }>;
  all(sql: string, ...args: Param[]): Promise<Row[]>;
  get(sql: string, ...args: Param[]): Promise<Row | undefined>;
}

export interface Database extends Queries {
  write<T>(work: (tx: Queries) => Promise<T>): Promise<T>;
  // Plusieurs requêtes sur la même connexion, sans transaction (ex. LAST_INSERT_ID()).
  session<T>(work: (connection: Queries) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

const sslModes = new Set(["DISABLED", "PREFERRED", "REQUIRED", "VERIFY_CA", "VERIFY_IDENTITY"]);
const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
const setupHelp = "Configure DATABASE_URL (mysql://utilisateur:motdepasse@hôte:3306/base).";

export function databaseOptions(env: Record<string, string | undefined> = process.env): PoolOptions {
  const raw = (env.DATABASE_URL ?? env.MYSQL_URL)?.trim();
  if (!raw) throw new Error(`Base MySQL absente. ${setupHelp}`);
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`DATABASE_URL n’est pas une URL valide. ${setupHelp}`);
  }
  const database = decodeURIComponent(url.pathname.slice(1));
  if (url.protocol !== "mysql:" || !url.hostname || !database || database.includes("/") || url.hash) {
    throw new Error(`DATABASE_URL doit ressembler à mysql://utilisateur:motdepasse@hôte:3306/base. ${setupHelp}`);
  }
  let sslMode = env.DATABASE_SSL === "false" ? "DISABLED" : "";
  for (const [name, value] of url.searchParams) {
    if (!["ssl-mode", "sslmode"].includes(name.toLowerCase()) || !sslModes.has(value.toUpperCase())) {
      throw new Error("DATABASE_URL accepte seulement le paramètre facultatif ssl-mode=DISABLED|PREFERRED|REQUIRED|VERIFY_CA|VERIFY_IDENTITY.");
    }
    sslMode ||= value.toUpperCase();
  }
  const local = localHosts.has(url.hostname.toLowerCase());
  const tls = sslMode ? sslMode !== "DISABLED" : !local;
  const poolSize = Number(env.DATABASE_POOL_SIZE ?? 10);
  if (!Number.isInteger(poolSize) || poolSize < 1 || poolSize > 50) throw new Error("DATABASE_POOL_SIZE doit être un entier de 1 à 50.");
  const ca = env.DATABASE_SSL_CA?.replaceAll("\\n", "\n").trim();
  return {
    host: url.hostname.replace(/^\[|\]$/g, ""),
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    charset: "utf8mb4",
    ssl: tls ? { minVersion: "TLSv1.2", rejectUnauthorized: true, ...(ca ? { ca } : {}) } : undefined,
    // MySQL 8 échange le mot de passe via une clé RSA : sans TLS, seul le bouclage local l'autorise.
    allowPublicKeyRetrieval: local && !tls,
    connectionLimit: poolSize,
    waitForConnections: true,
    queueLimit: 0,
    connectTimeout: 10_000,
    // Les fonctions serverless sont suspendues : on ferme vite les connexions inactives.
    idleTimeout: 20_000,
    maxIdle: poolSize - 1,
    enableKeepAlive: true,
    supportBigNumbers: true,
    decimalNumbers: true,
    stringifyObjects: true,
  };
}

export function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

const errorCode = (error: unknown) => typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
const closedBeforeSend = (error: unknown) => error instanceof Error && error.message.includes("Can't add new command when connection is in closed state");
const connectionLost = (error: unknown) => closedBeforeSend(error) || ["ECONNRESET", "EPIPE", "PROTOCOL_CONNECTION_LOST"].includes(errorCode(error));

// Une connexion inactive peut avoir été coupée pendant la suspension de la fonction : un seul nouvel essai.
function queries(target: Executor, retryStale: boolean): Queries {
  async function send(sql: string, args: Param[], retryable: (error: unknown) => boolean) {
    try {
      return (await target.query(sql, args))[0];
    } catch (error) {
      if (!retryStale || !retryable(error)) throw error;
      return (await target.query(sql, args))[0];
    }
  }
  return {
    run: async (sql, ...args) => ({ rowsAffected: (await send(sql, args, closedBeforeSend) as ResultSetHeader).affectedRows }),
    all: async (sql, ...args) => (await send(sql, args, connectionLost) as Row[]).map((row) => ({ ...row })),
    get: async (sql, ...args) => {
      const row = (await send(sql, args, connectionLost) as Row[])[0];
      return row && { ...row };
    },
  };
}

export async function openDatabase(options: { migrate?: boolean } = {}): Promise<Database> {
  const pool = createPool(databaseOptions());
  const db: Database = {
    ...queries(pool, true),
    async write(work) {
      for (let attempt = 1; ; attempt++) {
        const connection = await pool.getConnection();
        try {
          await connection.beginTransaction();
          const result = await work(queries(connection, false));
          await connection.commit();
          return result;
        } catch (error) {
          await connection.rollback().catch(() => {});
          if (attempt < 3 && errorCode(error) === "ER_LOCK_DEADLOCK") continue;
          throw error;
        } finally {
          connection.release();
        }
      }
    },
    close: () => pool.end(),
    async session(work) {
      const connection = await pool.getConnection();
      try {
        return await work(queries(connection, false));
      } finally {
        connection.release();
      }
    },
  };
  try {
    if (options.migrate) await initializeSchema(db);
    else await db.get("SELECT 1 AS ok");
    return db;
  } catch (error) {
    await db.close().catch(() => {});
    throw error;
  }
}
