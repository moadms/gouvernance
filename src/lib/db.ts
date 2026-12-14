import "server-only";
import { openDatabase } from "./database";

const cache = globalThis as typeof globalThis & { academyDatabase?: ReturnType<typeof openDatabase> };

export function getDb() {
  return cache.academyDatabase ??= openDatabase().catch((error: unknown) => {
    delete cache.academyDatabase;
    throw error;
  });
}
