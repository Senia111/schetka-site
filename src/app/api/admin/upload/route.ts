import { randomBytes } from "crypto";
import { db } from "@/db";
import { media } from "@/db/schema";
import { ensureDb } from "@/lib/db-init";
import { requireAdmin } from "@/lib/guard";

const TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};
const MAX_SIZE = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ error: "Файл не выбран" }, { status: 400 });
    }
    const ext = TYPES[file.type];
    if (!ext) {
      return Response.json({ error: "Поддерживаются изображения JPG, PNG, WebP, GIF и SVG" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return Response.json({ error: "Файл слишком большой (максимум 4 МБ)" }, { status: 400 });
    }
    const name = `${Date.now()}-${randomBytes(6).toString("hex")}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await ensureDb();
    await db.insert(media).values({ name, mime: file.type, data: buffer.toString("base64") });
    return Response.json({ url: `/api/media/${name}` });
  } catch (e) {
    console.error("upload error:", e);
    return Response.json({ error: "Не удалось загрузить файл" }, { status: 500 });
  }
}
