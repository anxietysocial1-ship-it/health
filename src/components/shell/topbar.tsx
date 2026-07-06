"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { repository } from "@/lib/data/repository";
import { GlobalSearch } from "./global-search";
import { LanguageSwitcher } from "./language-switcher";

export function Topbar() {
  const profile = repository.getProfile();

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[var(--border-hairline)] bg-white/55 px-4 py-3 backdrop-blur-xl lg:px-8">
      <GlobalSearch />
      <div className="ms-auto flex items-center gap-2">
        <LanguageSwitcher />
        <Link
          href="/timeline"
          aria-label="Notifications: 2 upcoming care items"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white/70 text-[var(--ink-secondary)] backdrop-blur transition-colors hover:text-[var(--ink-primary)]"
        >
          <Bell size={17} aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--brand-rose)] ring-2 ring-white"
          />
        </Link>
        <Link
          href="/profile"
          aria-label={`Profile: ${profile.fullName}`}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--brand-violet)] to-[var(--brand-sky)] text-sm font-semibold text-white shadow-md"
        >
          {profile.avatarSeed}
        </Link>
      </div>
    </header>
  );
}
