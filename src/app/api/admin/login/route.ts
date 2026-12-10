import { allowAttempt, clientIp, createSession, resetAttempts, sessionCookieHeader, verifyPassword } from "@/lib/auth";
import { isSecure } from "@/lib/guard";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const key = `login:${ip}`;
  if (!allowAttempt(key, 6, 10 * 60 * 1000)) {
    return Response.json({ error: "Слишком много попыток. Подождите 10 минут." }, { status: 429 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const ok = await verifyPassword(String(body.password ?? ""));
  if (!ok) {
    return Response.json({ error: "Неверный пароль" }, { status: 401 });
  }
  resetAttempts(key);
  const token = await createSession();
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": sessionCookieHeader(token, isSecure(req)),
    },
  });
}
