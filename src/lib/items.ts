import { safeUrl } from "./sanitize";

const s = (v: unknown, max = 600): string => (typeof v === "string" ? v.slice(0, max) : "");
const n = (v: unknown, def = 0): number => {
  const x = Number(v);
  return Number.isFinite(x) ? Math.trunc(x) : def;
};

export function cleanService(b: Record<string, unknown>) {
  return {
    title: s(b.title, 200) || "Новая услуга",
    description: s(b.description, 2000),
    price: s(b.price, 100),
    unit: s(b.unit, 100),
    image: safeUrl(b.image, ""),
    badge: s(b.badge, 60),
    sortOrder: n(b.sortOrder),
    active: b.active !== false,
  };
}

export function cleanPhoto(b: Record<string, unknown>) {
  return {
    image: safeUrl(b.image, ""),
    beforeImage: safeUrl(b.beforeImage, ""),
    caption: s(b.caption, 300),
    category: s(b.category, 100),
    sortOrder: n(b.sortOrder),
    active: b.active !== false,
  };
}

export function cleanReview(b: Record<string, unknown>) {
  return {
    author: s(b.author, 150) || "Клиент",
    text: s(b.text, 2000),
    rating: Math.min(5, Math.max(1, n(b.rating, 5))),
    date: s(b.date, 100),
    sortOrder: n(b.sortOrder),
    active: b.active !== false,
  };
}
