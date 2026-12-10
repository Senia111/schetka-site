import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// Во время сборки (next build) переменные окружения могут быть ещё не заданы,
// поэтому пул создаётся с заглушкой. Настоящая проверка — в ensureDb().
const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/build_placeholder";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
