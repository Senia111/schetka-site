"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

const inputCls =
  "w-full rounded-xl border-2 border-ink bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand";

export function LeadForm({ services, defaultService = "" }: { services: string[]; defaultService?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(defaultService);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    setService(defaultService);
  }, [defaultService]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, service, comment }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Не удалось отправить заявку");
      setState("ok");
      // Цель для рекламной аналитики (Яндекс.Метрика): отправка заявки.
      const w = window as unknown as { ym?: (...args: unknown[]) => void };
      w.ym?.("reachGoal", "lead");
    } catch (err) {
      const offline = typeof window !== "undefined" && window.location.protocol === "file:";
      setError(
        offline
          ? "Это предпросмотр: заявки здесь не отправляются. Позвоните нам по телефону."
          : (err as Error).message,
      );
      setState("error");
    }
  }

  if (state === "ok") {
    return (
      <div className="rounded-2xl border-3 border-ink bg-sun p-6 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-ink" />
        <p className="mt-3 font-display text-xl font-extrabold uppercase">Заявка отправлена!</p>
        <p className="mt-1 text-neutral-800">Мы свяжемся с вами в ближайшее время.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-bold">Ваше имя</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Как к вам обращаться"
          className={inputCls}
          maxLength={100}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-bold">Телефон *</label>
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+7 (___) ___-__-__"
          className={inputCls}
          maxLength={30}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-bold">Что нужно почистить</label>
        <select value={service} onChange={(e) => setService(e.target.value)} className={inputCls}>
          <option value="">Выберите услугу</option>
          {services.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
          <option value="Другое">Другое</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-bold">Комментарий</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder="Например: угловой диван, светлая ткань, пятна от кофе"
          className={inputCls}
          maxLength={1500}
        />
      </div>
      {state === "error" && <p className="text-sm font-semibold text-brand">{error}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="btn-brutal flex w-full items-center justify-center gap-2 rounded-2xl bg-brand py-4 font-display text-lg font-bold text-white disabled:opacity-60"
      >
        {state === "sending" && <Loader2 className="h-5 w-5 animate-spin" />}
        Отправить заявку
      </button>
      <p className="text-center text-xs text-neutral-500">
        Нажимая кнопку, вы соглашаетесь с{" "}
        <Link href="/privacy" target="_blank" prefetch={false} className="underline hover:text-ink">
          политикой обработки персональных данных
        </Link>
        .
      </p>
    </form>
  );
}
