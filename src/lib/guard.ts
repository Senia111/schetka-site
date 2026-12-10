import { isAdmin } from "./auth";

export async function requireAdmin(): Promise<Response | null> {
  return (await isAdmin()) ? null : Response.json({ error: "Нет доступа" }, { status: 401 });
}

export function isSecure(req: Request): boolean {
  return req.headers.get("x-forwarded-proto") === "https";
}
