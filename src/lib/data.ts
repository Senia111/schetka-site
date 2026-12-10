import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { leads, photos, reviews, services, settings } from "@/db/schema";
import { ensureDb } from "./db-init";
import { DEFAULT_PHOTOS, DEFAULT_REVIEWS, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "./defaults";
import { sanitizeSettings } from "./sanitize";
import type { AdminData, Photo, Review, Service, SiteData } from "./types";

function withIds<T extends object>(items: T[]): (T & { id: number })[] {
  return items.map((item, i) => ({ ...item, id: i + 1 }));
}

/** Данные по умолчанию — показываются, если база данных временно недоступна. */
export function fallbackData(): SiteData {
  return {
    settings: DEFAULT_SETTINGS,
    services: withIds(DEFAULT_SERVICES) as Service[],
    photos: withIds(DEFAULT_PHOTOS) as Photo[],
    reviews: withIds(DEFAULT_REVIEWS) as Review[],
  };
}

async function readSettings() {
  const [row] = await db.select().from(settings).where(eq(settings.key, "site"));
  return sanitizeSettings(row?.value ?? {});
}

export async function getSiteData(): Promise<SiteData> {
  try {
    await ensureDb();
    const [s, sv, ph, rv] = await Promise.all([
      readSettings(),
      db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(photos).where(eq(photos.active, true)).orderBy(asc(photos.sortOrder), asc(photos.id)),
      db.select().from(reviews).where(eq(reviews.active, true)).orderBy(asc(reviews.sortOrder), asc(reviews.id)),
    ]);
    return { settings: s, services: sv, photos: ph, reviews: rv };
  } catch (e) {
    // Если база не настроена — показываем ошибку, а не сайт с пустыми данными.
    if (!process.env.DATABASE_URL) throw e;
    console.error("getSiteData failed:", e);
    return fallbackData();
  }
}

export async function getAdminData(): Promise<AdminData> {
  await ensureDb();
  const [s, sv, ph, rv, ld] = await Promise.all([
    readSettings(),
    db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
    db.select().from(photos).orderBy(asc(photos.sortOrder), asc(photos.id)),
    db.select().from(reviews).orderBy(asc(reviews.sortOrder), asc(reviews.id)),
    db.select().from(leads).orderBy(desc(leads.createdAt), desc(leads.id)).limit(300),
  ]);
  return {
    settings: s,
    services: sv,
    photos: ph,
    reviews: rv,
    leads: ld.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() })),
  };
}
