import type { MetadataRoute } from "next";

// Формируется при каждом запросе, чтобы учитывать адрес сайта из настроек окружения.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  // Карта сайта формируется только когда задан адрес сайта (NEXT_PUBLIC_SITE_URL).
  if (!base) return [];
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
