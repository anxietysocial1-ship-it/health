"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { locales } from "@/lib/i18n/dictionaries";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

/** Always visible top-right; persists choice (localStorage + profile). */
export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const current = locales.find((l) => l.code === locale) ?? locales[0];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.label}`}
        className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white/70 px-3 py-2 text-sm text-[var(--ink-secondary)] backdrop-blur transition-colors hover:text-[var(--ink-primary)]"
      >
        <Globe size={16} aria-hidden="true" />
        <span className="hidden sm:block">{current.label}</span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Choose language"
          className="absolute end-0 top-12 z-50 w-44 rounded-2xl border border-[var(--border-hairline)] bg-white/95 p-1.5 shadow-xl backdrop-blur-xl"
        >
          {locales.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                aria-selected={l.code === locale}
                onClick={() => {
                  setLocale(l.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[var(--surface-inset)]",
                  l.code === locale ? "font-semibold text-[var(--ink-primary)]" : "text-[var(--ink-secondary)]",
                )}
              >
                {l.label}
                {l.code === locale && <Check size={14} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
