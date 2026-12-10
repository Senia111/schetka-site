"use client";

import { useId } from "react";

export function VkIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#0077FF" />
      <path
        fill="#fff"
        d="M13.162 18.994c.609 0 .858-.406.851-.915-.031-1.917.714-2.949 2.059-1.604 1.488 1.488 1.796 2.519 3.603 2.519h3.2c.808 0 1.126-.26 1.126-.668 0-.863-1.421-2.386-2.625-3.504-1.686-1.565-1.765-1.602-.313-3.486 1.801-2.339 4.157-5.336 2.073-5.336h-3.981c-.772 0-.828.435-1.103 1.083-.995 2.347-2.886 5.387-3.604 4.922-.751-.485-.407-2.406-.35-5.261.015-.754.011-1.271-1.141-1.539-.629-.145-1.241-.205-1.809-.205-2.273 0-3.841.953-2.95 1.119 1.571.293 1.42 3.692 1.054 5.16-.638 2.556-3.036-2.024-4.035-4.305-.241-.548-.315-.974-1.175-.974h-3.255c-.492 0-.787.16-.787.516 0 .602 2.96 6.72 5.786 9.77 2.756 2.975 5.48 2.708 7.376 2.708z"
      />
    </svg>
  );
}

export function MaxIcon({ className = "w-6 h-6" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`maxg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#00BFFF" />
          <stop offset="0.5" stopColor="#471AFF" />
          <stop offset="1" stopColor="#9500FF" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill={`url(#maxg-${id})`} />
      <path
        d="M12 5.6c-3.8 0-6.9 2.6-6.9 5.9 0 1.8.9 3.5 2.4 4.5l-.5 2.5 2.6-1.2c.8.1 1.6.2 2.4.2 3.8 0 6.9-2.6 6.9-5.9S15.8 5.6 12 5.6z"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
