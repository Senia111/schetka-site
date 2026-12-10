import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { ensureDb } from "@/lib/db-init";
import { requireAdmin } from "@/lib/guard";
import { cleanReview } from "@/lib/items";

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const data = cleanReview(body);
    const id = Number(body.id);
    await ensureDb();
    if (id > 0) {
      const [row] = await db.update(reviews).set(data).where(eq(reviews.id, id)).returning();
      if (!row) return Response.json({ error: "Отзыв не найден" }, { status: 404 });
      return Response.json({ item: row });
    }
    if (!data.sortOrder) {
      const [m] = await db.select({ max: sql<number>`coalesce(max(${reviews.sortOrder}), 0)` }).from(reviews);
      data.sortOrder = Number(m?.max ?? 0) + 1;
    }
    const [row] = await db.insert(reviews).values(data).returning();
    return Response.json({ item: row });
  } catch (e) {
    console.error("reviews error:", e);
    return Response.json({ error: "Не удалось сохранить отзыв" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "Не указан id" }, { status: 400 });
  await ensureDb();
  await db.delete(reviews).where(eq(reviews.id, id));
  return Response.json({ ok: true });
}
