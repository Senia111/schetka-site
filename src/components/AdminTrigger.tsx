"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Settings } from "lucide-react";

/**
 * Скрытый вход в админ-панель:
 *  — Ctrl+Shift+E (или Cmd+Shift+E) на клавиатуре;
 *  — три быстрых клика по логотипу в подвале сайта.
 * Обычные посетители не видят никакой кнопки.
 */
export function AdminTrigger({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const clicks = useRef({ n: 0, t: 0 });

  // В файле предпросмотра админ-панели нет — показываем понятное сообщение вместо ошибки.
  const openAdmin = () => {
    if (window.location.protocol === "file:") {
      window.alert(
        "Это файл предпросмотра — в нём нет панели редактирования.\n\nЧтобы редактировать сайт, откройте его в интернете или запустите на компьютере командой npm run dev, а затем нажмите Ctrl+Shift+E.",
      );
      return;
    }
    router.push("/admin");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (k === "e" || k === "у")) {
        e.preventDefault();
        openAdmin();
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest?.("[data-admin-trigger]")) return;
      const now = Date.now();
      const c = clicks.current;
      c.n = now - c.t < 900 ? c.n + 1 : 1;
      c.t = now;
      if (c.n >= 3) {
        c.n = 0;
        openAdmin();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [router]);

  if (!isAdmin) return null;

  return (
    <Link
      href="/admin"
      className="btn-brutal fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full bg-sun px-4 py-2.5 font-display text-sm font-bold md:bottom-5"
    >
      <Settings className="h-4 w-4" />
      Админ-панель
    </Link>
  );
}
