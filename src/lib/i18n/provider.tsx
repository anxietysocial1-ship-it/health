"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { DEFAULT_LOCALE, locales, matchLocale, type Dictionary } from "./dictionaries";

const STORAGE_KEY = "healthsphere.locale";
const CHANGE_EVENT = "healthsphere:locale-change";

/**
 * Locale lives in localStorage and is consumed as an external store, so the
 * server render uses the default and the client corrects itself without
 * cascading effects. First visit falls back to the browser language; the
 * choice is persisted per device (and mirrored to the profile once signed in).
 */
let detectedCache: string | null = null;

function getLocaleSnapshot(): string {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved && locales.some((l) => l.code === saved)) return saved;
  detectedCache ??= matchLocale(window.navigator.languages ?? []);
  return detectedCache;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // cross-tab sync
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function setStoredLocale(code: string): void {
  window.localStorage.setItem(STORAGE_KEY, code);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

interface I18nContextValue {
  locale: string;
  t: Dictionary;
  setLocale: (code: string) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getLocaleSnapshot, () => DEFAULT_LOCALE);

  // Stamp <html lang/dir> so screen readers and RTL layouts follow the locale.
  useEffect(() => {
    const info = locales.find((l) => l.code === locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = info?.dir ?? "ltr";
  }, [locale]);

  const dictionary = (locales.find((l) => l.code === locale) ?? locales[0]).dictionary;

  return (
    <I18nContext.Provider value={{ locale, t: dictionary, setLocale: setStoredLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
