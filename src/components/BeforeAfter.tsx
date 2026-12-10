"use client";

import { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

export function BeforeAfter({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);

  const update = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  };

  return (
    <div
      ref={ref}
      className="relative aspect-[4/3] overflow-hidden select-none touch-none cursor-ew-resize bg-neutral-100"
      role="slider"
      aria-label="Сравнение до и после чистки"
      aria-valuenow={Math.round(pos)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons > 0) update(e.clientX);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
        if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
      }}
    >
      <img src={after} alt={alt} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      </div>
      <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white ring-2 ring-ink" style={{ left: `${pos}%` }} />
      <div
        className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-3 border-ink bg-sun shadow-[3px_3px_0_#111]"
        style={{ left: `${pos}%` }}
      >
        <MoveHorizontal className="h-5 w-5 text-ink" />
      </div>
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase text-white">
        До
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full border-2 border-ink bg-sun px-3 py-1 text-xs font-bold uppercase text-ink">
        После
      </span>
    </div>
  );
}
