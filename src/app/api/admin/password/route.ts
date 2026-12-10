import { createSession, sessionCookieHeader, setPassword, verifyPassword } from "@/lib/auth";
import { isSecure, requireAdmin } from "@/lib/guard";

export async function POST(req: Request) {
  const deny = await requireAdmin();
  if (deny) return deny;
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const current = String(body.current ?? "");
    const next = String(body.next ?? "");
    if (!(await verifyPassword(current))) {
      return Response.json({ error: "Текущий пароль указан неверно" }, { status: 400 });
    }
    if (next.length < 6) {
      return Response.json({ error: "Новый пароль — минимум 6 символов" }, { status: 400 });
    }
    await setPassword(next);
    const token = await createSession();
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": sessionCookieHeader(token, isSecure(req)),
      },
    });
  } catch (e) {
    console.error("password error:", e);
    return Response.json({ error: "Не удалось изменить пароль" }, { status: 500 });
  }
}
