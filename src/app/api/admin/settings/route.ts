import { db } from "@/db";
import { settings } from "@/db/schema";
import { ensureDb } from "@/lib/db-init";
import { requireAdmin } from "@/lib/guard";
import { sanitizeSettings } from "@/lib/sanitize";

export async function PUT(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const clean = sanitizeSettings(body.settings);
    await ensureDb();
    await db
      .insert(settings)
      .values({ key: "site", value: clean, updatedAt: new Date() })
      .onConflictDoUpdate({ target: settings.key, set: { value: clean, updatedAt: new Date() } });
    return Response.json({ settings: clean });
  } catch (e) {
    console.error("settings error:", e);
    return Response.json({ error: "Не удалось сохранить настройки" }, { status: 500 });
  }
}
