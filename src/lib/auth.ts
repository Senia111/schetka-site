import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { ensureDb } from "./db-init";

export const ADMIN_COOKIE = "schetka_admin";
const SESSION_TTL = 60 * 60 * 24 * 30;

/** Пароль по умолчанию (если не задан ADMIN_PASSWORD и ещё не изменён в панели). */
export const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "schetka2026";

type StoredHash = { salt: string; hash: string };

async function getStoredHash(): Promise<StoredHash | null> {
  try {
    await ensureDb();
    const [row] = await db.select().from(settings).where(eq(settings.key, "admin_password"));
    const v = row?.value as StoredHash | undefined;
    if (v && typeof v.salt === "string" && typeof v.hash === "string") return v;
    return null;
  } catch {
    return null;
  }
}

export async function verifyPassword(input: string): Promise<boolean> {
  const stored = await getStoredHash();
  if (stored) {
    const h = scryptSync(input, stored.salt, 64);
    const expected = Buffer.from(stored.hash, "hex");
    return h.length === expected.length && timingSafeEqual(h, expected);
  }
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(DEFAULT_ADMIN_PASSWORD).digest();
  return timingSafeEqual(a, b);
}

export async function setPassword(next: string): Promise<void> {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(next, salt, 64).toString("hex");
  await ensureDb();
  await db
    .insert(settings)
    .values({ key: "admin_password", value: { salt, hash }, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value: { salt, hash }, updatedAt: new Date() },
    });
}

async function sessionSecret(): Promise<string> {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  const stored = await getStoredHash();
  return createHash("sha256")
    .update(`schetka:${stored ? stored.hash : DEFAULT_ADMIN_PASSWORD}`)
    .digest("hex");
}

export async function createSession(): Promise<string> {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_TTL * 1000 })).toString("base64url");
  const sig = createHmac("sha256", await sessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export async function isAdmin(): Promise<boolean> {
  try {
    const jar = await cookies();
    const token = jar.get(ADMIN_COOKIE)?.value;
    if (!token) return false;
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return false;
    const expected = createHmac("sha256", await sessionSecret()).update(payload).digest("base64url");
    if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp?: number };
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function sessionCookieHeader(token: string, secure: boolean): string {
  return `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL}${secure ? "; Secure" : ""}`;
}

export function clearCookieHeader(): string {
  return `${ADMIN_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

/** Простая защита от перебора: не больше N попыток на IP за окно времени. */
const g = globalThis as typeof globalThis & { __schetkaLimit?: Map<string, { n: number; t: number }> };

function bucket(): Map<string, { n: number; t: number }> {
  if (!g.__schetkaLimit) g.__schetkaLimit = new Map();
  return g.__schetkaLimit;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export function allowAttempt(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const map = bucket();
  const rec = map.get(key);
  if (!rec || now - rec.t > windowMs) {
    map.set(key, { n: 1, t: now });
    return true;
  }
  rec.n += 1;
  return rec.n <= max;
}

export function resetAttempts(key: string): void {
  bucket().delete(key);
}
