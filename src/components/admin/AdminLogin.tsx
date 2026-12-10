"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { Logo } from "../Logo";
import { inputCls } from "./fields";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Не удалось войти");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="brutal w-full max-w-md rounded-3xl bg-white p-8">
        <Logo variant="mark" className="mx-auto h-20 w-auto" />
        <h1 className="mt-4 text-center font-display text-2xl font-extrabold uppercase">Вход в админ-панель</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-bold">Пароль</span>
            <input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </label>
          {error && <p className="text-sm font-semibold text-brand">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="btn-brutal flex w-full items-center justify-center gap-2 rounded-2xl bg-brand py-3.5 font-display font-bold text-white disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-5 w-5" />}
            Войти
          </button>
        </form>
        <Link href="/" className="mt-6 block text-center text-sm text-neutral-500 hover:text-ink">
          ← Вернуться на сайт
        </Link>
      </div>
    </div>
  );
}
