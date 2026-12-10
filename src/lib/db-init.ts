import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos, reviews, services, settings } from "@/db/schema";
import { DEFAULT_PHOTOS, DEFAULT_REVIEWS, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "./defaults";

const g = globalThis as typeof globalThis & { __schetkaInit?: Promise<void> };

/** Создаёт таблицы (если их ещё нет) и один раз наполняет сайт стартовым содержимым. */
export function ensureDb(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    return Promise.reject(new Error("Не задана переменная окружения DATABASE_URL"));
  }
  if (!g.__schetkaInit) {
    g.__schetkaInit = init().catch((err) => {
      g.__schetkaInit = undefined;
      throw err;
    });
  }
  return g.__schetkaInit;
}

async function init() {
  await db.execute(sql`CREATE TABLE IF NOT EXISTS services (
    id serial PRIMARY KEY,
    title text NOT NULL,
    description text NOT NULL DEFAULT '',
    price text NOT NULL DEFAULT '',
    unit text NOT NULL DEFAULT '',
    image text NOT NULL DEFAULT '',
    badge text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS photos (
    id serial PRIMARY KEY,
    image text NOT NULL,
    before_image text NOT NULL DEFAULT '',
    caption text NOT NULL DEFAULT '',
    category text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS reviews (
    id serial PRIMARY KEY,
    author text NOT NULL,
    text text NOT NULL,
    rating integer NOT NULL DEFAULT 5,
    date text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS leads (
    id serial PRIMARY KEY,
    name text NOT NULL DEFAULT '',
    phone text NOT NULL,
    service text NOT NULL DEFAULT '',
    comment text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'new',
    created_at timestamp NOT NULL DEFAULT now()
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS settings (
    key text PRIMARY KEY,
    value jsonb NOT NULL,
    updated_at timestamp NOT NULL DEFAULT now()
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS media (
    name text PRIMARY KEY,
    mime text NOT NULL,
    data text NOT NULL,
    created_at timestamp NOT NULL DEFAULT now()
  )`);

  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(89303614)`);
    const flag = await tx.select().from(settings).where(eq(settings.key, "seeded"));
    if (flag.length > 0) return;
    await tx.insert(settings).values({ key: "site", value: DEFAULT_SETTINGS });
    await tx.insert(settings).values({ key: "seeded", value: true });
    await tx.insert(services).values(DEFAULT_SERVICES);
    await tx.insert(photos).values(DEFAULT_PHOTOS);
    await tx.insert(reviews).values(DEFAULT_REVIEWS);
  });
}
