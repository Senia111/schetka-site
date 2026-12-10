export function telHref(phone: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "tel:";
  if (digits.length === 11 && digits.startsWith("8")) return `tel:+7${digits.slice(1)}`;
  if (digits.length === 10) return `tel:+7${digits}`;
  return `tel:+${digits}`;
}

export function formatPhone(raw: string): string {
  const d = (raw || "").replace(/\D/g, "");
  if (d.length === 11 && (d.startsWith("7") || d.startsWith("8"))) {
    return `+7 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9, 11)}`;
  }
  return raw;
}
