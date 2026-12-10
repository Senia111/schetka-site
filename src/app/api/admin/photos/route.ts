import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { ensureDb } from "@/lib/db-init";
import { requireAdmin } from "@/lib/guard";
import { cleanPhoto } from "@/lib/items";

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const data = cleanPhoto(body);
    if (!data.image) return Response.json({ error: "Добавьте фотографию" }, { status: 400 });
    const id = Number(body.id);
    await ensureDb();
    if (id > 0) {
      const [row] = await db.update(photos).set(data).where(eq(photos.id, id)).returning();
      if (!row) return Response.json({ error: "Фотография не найдена" }, { status: 404 });
      return Response.json({ item: row });
    }
    if (!data.sortOrder) {
      const [m] = await db.select({ max: sql<number>`coalesce(max(${photos.sortOrder}), 0)` }).from(photos);
      data.sortOrder = Number(m?.max ?? 0) + 1;
    }
    const [row] = await db.insert(photos).values(data).returning();
    return Response.json({ item: row });
  } catch (e) {
    console.error("photos error:", e);
    return Response.json({ error: "Не удалось сохранить фотографию" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "Не указан id" }, { status: 400 });
  await ensureDb();
  await db.delete(photos).where(eq(photos.id, id));
  return Response.json({ ok: true });
}
