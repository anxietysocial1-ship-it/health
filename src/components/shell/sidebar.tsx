"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Award,
  FileText,
  HeartPulse,
  LayoutDashboard,
  MessageCircleHeart,
  Pill,
  Settings,
  ShieldAlert,
  User,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { levelProgress } from "@/lib/gamification/xp";
import { repository } from "@/lib/data/repository";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", key: "dashboard", icon: LayoutDashboard },
  { href: "/timeline", key: "timeline", icon: Activity },
  { href: "/medications", key: "medications", icon: Pill },
  { href: "/records", key: "records", icon: FileText },
  { href: "/vitals", key: "vitals", icon: HeartPulse },
  { href: "/emergency", key: "emergency", icon: ShieldAlert },
  { href: "/assistant", key: "assistant", icon: MessageCircleHeart },
  { href: "/achievements", key: "achievements", icon: Award },
  { href: "/profile", key: "profile", icon: User },
  { href: "/settings", key: "settings", icon: Settings },
] as const;

export function Sidebar() {
  const { t } = useI18n();
  const pathname = usePathname();
  const game = repository.getGamification();
  const progress = levelProgress(game.xp);

  return (
    <aside
      className="fixed inset-y-0 start-0 z-30 hidden w-60 flex-col gap-1 border-e border-[var(--border-hairline)] bg-white/60 p-4 backdrop-blur-xl lg:flex"
      aria-label="Primary"
    >
      <Link href="/" className="mb-4 flex items-center gap-2.5 px-2 py-1">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--brand-sky)] to-[var(--brand-teal)] text-white shadow-md"
        >
          <HeartPulse size={20} strokeWidth={2.2} />
        </span>
        <span>
          <span className="block text-[15px] font-semibold leading-tight">{t.appName}</span>
          <span className="block text-[11px] text-[var(--ink-muted)]">{t.tagline}</span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-0.5" aria-label="Modules">
        {NAV.map(({ href, key, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors duration-150",
                active
                  ? "bg-[var(--brand-sky-soft)] font-medium text-[#1a5cae]"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]",
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
              {t.nav[key]}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-2xl border border-[var(--border-hairline)] bg-white/70 p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--ink-primary)]">
            {t.common.level} {progress.level}
          </span>
          <span className="tnum text-[var(--ink-muted)]">
            {progress.intoLevel}/{progress.neededForNext} XP
          </span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-inset)]"
          role="progressbar"
          aria-valuenow={progress.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Level ${progress.level} progress`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--brand-sky)] to-[var(--brand-violet)] transition-[width] duration-500"
            style={{ width: `${progress.pct}%` }}
          />
        </div>
        <p className="mt-2 flex items-center gap-1 text-xs text-[var(--ink-secondary)]">
          <span aria-hidden="true">🔥</span> {game.streakDays} {t.common.dayStreak}
        </p>
      </div>
    </aside>
  );
}
