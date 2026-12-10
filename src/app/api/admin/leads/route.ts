import { eq } from "drizzle-orm";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { ensureDb } from "@/lib/db-init";
import { requireAdmin } from "@/lib/guard";

export async function PATCH(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const id = Number(body.id);
    const status = body.status === "done" ? "done" : "new";
    if (!id) return Response.json({ error: "Не указан id" }, { status: 400 });
    await ensureDb();
    await db.update(leads).set({ status }).where(eq(leads.id, id));
    return Response.json({ ok: true });
  } catch (e) {
    console.error("leads error:", e);
    return Response.json({ error: "Не удалось обновить заявку" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "Не указан id" }, { status: 400 });
  await ensureDb();
  await db.delete(leads).where(eq(leads.id, id));
  return Response.json({ ok: true });
}
