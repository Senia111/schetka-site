import { db } from "@/db";
import { leads } from "@/db/schema";
import { allowAttempt, clientIp } from "@/lib/auth";
import { ensureDb } from "@/lib/db-init";

export async function POST(req: Request) {
  try {
    if (!allowAttempt(`lead:${clientIp(req)}`, 10, 10 * 60 * 1000)) {
      return Response.json({ error: "Слишком много заявок. Попробуйте чуть позже или позвоните нам." }, { status: 429 });
    }
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const phone = String(body.phone ?? "").trim().slice(0, 40);
    if (phone.replace(/\D/g, "").length < 10) {
      return Response.json({ error: "Укажите корректный номер телефона" }, { status: 400 });
    }
    const name = String(body.name ?? "").trim().slice(0, 100);
    const service = String(body.service ?? "").trim().slice(0, 150);
    const comment = String(body.comment ?? "").trim().slice(0, 1500);

    await ensureDb();
    await db.insert(leads).values({ name, phone, service, comment });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("lead error:", e);
    return Response.json({ error: "Не удалось отправить заявку. Позвоните нам по телефону." }, { status: 500 });
  }
}
