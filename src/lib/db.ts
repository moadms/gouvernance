import "server-only";
import { openDatabase } from "./database";

const cache = globalThis as typeof globalThis & { academyDatabase?: ReturnType<typeof openDatabase> };

// Sur Vercel le schéma est créé au build (npm run db:setup) ; en local il est vérifié au premier accès.
export function getDb() {
  return cache.academyDatabase ??= openDatabase({ migrate: !process.env.VERCEL }).catch((error: unknown) => {
    delete cache.academyDatabase;
    throw error;
  });
}
