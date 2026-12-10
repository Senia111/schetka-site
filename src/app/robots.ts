import type { MetadataRoute } from "next";

// Формируется при каждом запросе, чтобы учитывать адрес сайта из настроек окружения.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: base ? `${base}/sitemap.xml` : undefined,
  };
}
