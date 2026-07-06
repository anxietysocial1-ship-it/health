"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FileText, Pill, Search, Stethoscope, X } from "lucide-react";
import { repository } from "@/lib/data/repository";
import { useI18n } from "@/lib/i18n/provider";
import { formatDate } from "@/lib/utils";

/**
 * Global record search ("my last MRI", "blood test from January"…).
 * Keyword tier today; the same box becomes the semantic search entry point
 * in Milestone 3. Opens with ⌘K / Ctrl-K, closes with Escape.
 */
export function GlobalSearch() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const results = query.trim() ? repository.search(query) : null;
  const hasResults =
    results &&
    (results.documents.length || results.medications.length || results.conditions.length || results.events.length);

  return (
    <div ref={rootRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white/70 px-4 py-2 backdrop-blur transition-shadow focus-within:shadow-md">
        <Search size={16} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open && !!hasResults}
          aria-controls="global-search-results"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={t.common.search}
          className="w-full bg-transparent text-sm text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)]"
        />
        {query ? (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
            <X size={14} className="text-[var(--ink-muted)]" />
          </button>
        ) : (
          <kbd className="hidden rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)] sm:block">
            ⌘K
          </kbd>
        )}
      </div>

      {open && results && (
        <div
          id="global-search-results"
          className="absolute inset-x-0 top-12 z-50 max-h-[420px] overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-white/95 p-2 shadow-xl backdrop-blur-xl"
        >
          {!hasResults && (
            <p className="px-3 py-6 text-center text-sm text-[var(--ink-muted)]">
              No matches for “{query}” — try a medicine, report, or doctor name.
            </p>
          )}
          {results.documents.map((d) => (
            <Link
              key={d.id}
              href="/records"
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-[var(--surface-inset)]"
            >
              <FileText size={16} className="mt-0.5 shrink-0 text-[var(--brand-sky)]" aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium">{d.title}</span>
                <span className="block text-xs text-[var(--ink-muted)]">
                  {d.issuer} · {formatDate(d.issuedOn)}
                </span>
              </span>
            </Link>
          ))}
          {results.medications.map((m) => (
            <Link
              key={m.id}
              href="/medications"
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-[var(--surface-inset)]"
            >
              <Pill size={16} className="mt-0.5 shrink-0 text-[var(--brand-teal)]" aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium">{m.name}</span>
                <span className="block text-xs text-[var(--ink-muted)]">
                  {m.genericName} · {m.prescribedBy}
                </span>
              </span>
            </Link>
          ))}
          {results.conditions.map((c) => (
            <Link
              key={c.id}
              href="/timeline"
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-[var(--surface-inset)]"
            >
              <Stethoscope size={16} className="mt-0.5 shrink-0 text-[var(--brand-violet)]" aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium">{c.name}</span>
                <span className="block text-xs text-[var(--ink-muted)]">
                  {c.doctor} · {formatDate(c.diagnosedOn)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
