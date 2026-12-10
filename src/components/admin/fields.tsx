"use client";

import { useState, type ReactNode } from "react";
import { ImageIcon, Plus, Trash2, Upload } from "lucide-react";
import type { Feature } from "@/lib/types";

export const inputCls =
  "w-full rounded-xl border-2 border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-neutral-500">{hint}</span>}
    </label>
  );
}

export function Text({
  label,
  value,
  onChange,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputCls} />
    </Field>
  );
}

export function Area({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} className={inputCls} />
    </Field>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border-2 border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 font-display text-lg font-extrabold uppercase">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Ошибка загрузки");
      onChange(data.url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <span className="mb-1 block text-sm font-bold">{label}</span>
      <div className="flex items-start gap-3">
        {value ? (
          <img src={value} alt="" className="h-20 w-24 shrink-0 rounded-xl border-2 border-neutral-300 bg-neutral-100 object-cover" />
        ) : (
          <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 text-neutral-400">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}
        <div className="flex-1 space-y-2">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ссылка на изображение или загрузите файл"
            className={inputCls}
          />
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-ink px-3 py-1.5 text-sm font-semibold text-white">
              <Upload className="h-4 w-4" />
              {loading ? "Загрузка…" : "Загрузить файл"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void upload(file);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="rounded-lg border-2 border-neutral-300 px-3 py-1.5 text-sm font-semibold hover:border-brand hover:text-brand"
              >
                Убрать
              </button>
            )}
          </div>
          {hint && <p className="text-xs text-neutral-500">{hint}</p>}
          {error && <p className="text-xs font-semibold text-brand">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function FeatureList({
  value,
  onChange,
  firstLabel = "Заголовок",
  secondLabel = "Текст",
}: {
  value: Feature[];
  onChange: (v: Feature[]) => void;
  firstLabel?: string;
  secondLabel?: string;
}) {
  const update = (i: number, patch: Partial<Feature>) =>
    onChange(value.map((item, idx) => (idx === i ? { ...item, ...patch } : item)));
  return (
    <div className="space-y-3">
      {value.map((item, i) => (
        <div key={i} className="space-y-2 rounded-xl border-2 border-neutral-200 p-3">
          <div className="flex gap-2">
            <input
              value={item.title}
              onChange={(e) => update(i, { title: e.target.value })}
              placeholder={firstLabel}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              aria-label="Удалить пункт"
              className="shrink-0 rounded-xl border-2 border-neutral-300 px-3 text-neutral-500 hover:border-brand hover:text-brand"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <textarea
            value={item.text}
            onChange={(e) => update(i, { text: e.target.value })}
            placeholder={secondLabel}
            rows={2}
            className={inputCls}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { title: "", text: "" }])}
        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-dashed border-neutral-400 px-3 py-2 text-sm font-semibold hover:border-ink"
      >
        <Plus className="h-4 w-4" /> Добавить пункт
      </button>
    </div>
  );
}

export function StringList({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="flex gap-2">
          <input
            value={item}
            onChange={(e) => onChange(value.map((x, idx) => (idx === i ? e.target.value : x)))}
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, idx) => idx !== i))}
            aria-label="Удалить пункт"
            className="shrink-0 rounded-xl border-2 border-neutral-300 px-3 text-neutral-500 hover:border-brand hover:text-brand"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, ""])}
        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-dashed border-neutral-400 px-3 py-2 text-sm font-semibold hover:border-ink"
      >
        <Plus className="h-4 w-4" /> Добавить пункт
      </button>
    </div>
  );
}
