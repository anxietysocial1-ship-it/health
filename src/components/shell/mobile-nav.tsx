"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  HeartPulse,
  LayoutDashboard,
  MessageCircleHeart,
  Pill,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", key: "dashboard", icon: LayoutDashboard },
  { href: "/timeline", key: "timeline", icon: Activity },
  { href: "/medications", key: "medications", icon: Pill },
  { href: "/vitals", key: "vitals", icon: HeartPulse },
  { href: "/assistant", key: "assistant", icon: MessageCircleHeart },
] as const;

/** Bottom tab bar for phones; the sidebar covers ≥lg screens. */
export function MobileNav() {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around border-t border-[var(--border-hairline)] bg-white/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      {ITEMS.map(({ href, key, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px]",
              active ? "font-semibold text-[var(--brand-sky)]" : "text-[var(--ink-muted)]",
            )}
          >
            <Icon size={20} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
            {t.nav[key]}
          </Link>
        );
      })}
    </nav>
  );
}
