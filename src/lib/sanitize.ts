import type { Feature, FaqItem, SiteSettings } from "./types";
import { DEFAULT_SETTINGS } from "./defaults";

const LONG_FIELDS = new Set(["aboutText", "footerText", "heroSubtitle", "contactSubtitle", "priceNote"]);
const URL_FIELDS = new Set(["vk", "max", "telegram", "whatsapp", "logo", "logoMark", "heroImage"]);

function str(v: unknown, fallback: string, max = 600): string {
  return typeof v === "string" ? v.slice(0, max) : fallback;
}

export function safeUrl(v: unknown, fallback: string): string {
  if (typeof v !== "string") return fallback;
  const t = v.trim().slice(0, 500);
  if (!t) return "";
  if (/^https?:\/\//i.test(t)) return t;
  if (/^\//.test(t)) return t;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(t)) return `https://${t}`;
  return fallback;
}

function featureList(v: unknown, fallback: Feature[]): Feature[] {
  if (!Array.isArray(v)) return fallback;
  return v
    .map((item) => {
      const o = (item ?? {}) as Record<string, unknown>;
      return { title: str(o.title, "", 200), text: str(o.text, "", 1200) };
    })
    .filter((item) => item.title || item.text);
}

function faqList(v: unknown, fallback: FaqItem[]): FaqItem[] {
  if (!Array.isArray(v)) return fallback;
  return v
    .map((item) => {
      const o = (item ?? {}) as Record<string, unknown>;
      return { q: str(o.q, "", 300), a: str(o.a, "", 2000) };
    })
    .filter((item) => item.q || item.a);
}

function bullets(v: unknown, fallback: string[]): string[] {
  if (!Array.isArray(v)) return fallback;
  return v.map((item) => str(item, "", 200)).filter(Boolean);
}

/** Приводит присланные из админ-панели настройки к безопасному виду. */
export function sanitizeSettings(input: unknown): SiteSettings {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  const out = { ...d };

  for (const key of Object.keys(d) as (keyof SiteSettings)[]) {
    const fallback = d[key];
    const raw = o[key];
    if (typeof fallback === "string") {
      const value = str(raw, fallback, LONG_FIELDS.has(key) ? 5000 : 600);
      (out as Record<string, unknown>)[key] = URL_FIELDS.has(key) ? safeUrl(raw, fallback) : value;
    }
  }

  out.heroBullets = bullets(o.heroBullets, d.heroBullets);
  out.features = featureList(o.features, d.features);
  out.steps = featureList(o.steps, d.steps);
  out.faq = faqList(o.faq, d.faq);

  if (!out.phoneDisplay.trim()) out.phoneDisplay = out.phone;
  return out;
}
