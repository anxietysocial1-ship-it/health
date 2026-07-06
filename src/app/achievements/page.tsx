"use client";

import {
  Archive,
  Flame,
  Footprints,
  HeartPulse,
  Lock,
  Map,
  Moon,
  Pill,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import { ProgressRing } from "@/components/ui/progress-ring";
import { levelProgress } from "@/lib/gamification/xp";
import { repository } from "@/lib/data/repository";
import { useI18n } from "@/lib/i18n/provider";
import { cn, formatDate } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Flame,
  Pill,
  Footprints,
  Archive,
  HeartPulse,
  Trophy,
  Map,
  Moon,
};

export default function AchievementsPage() {
  const { t } = useI18n();
  const game = repository.getGamification();
  const progress = levelProgress(game.xp);
  const achievements = repository.getAchievements();
  const unlocked = achievements.filter((a) => a.unlockedOn);
  const locked = achievements.filter((a) => !a.unlockedOn);

  return (
    <div className="space-y-8">
      <PageHeader
        title={t.nav.achievements}
        description="Progress you can feel. Every healthy habit earns XP — and nothing here ever shames a bad week."
      />

      {/* Level + streak header */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rise-in rise-in-1 flex items-center gap-5">
          <ProgressRing
            value={progress.pct}
            size={110}
            strokeWidth={10}
            color="var(--brand-violet)"
            label={`${t.common.level} ${progress.level}`}
            sublabel={`${t.common.level} ${progress.level}`}
          />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">
              {t.common.level}
            </p>
            <p className="text-3xl font-semibold leading-none">{progress.level}</p>
            <p className="tnum mt-1.5 text-xs text-[var(--ink-secondary)]">
              {progress.intoLevel} / {progress.neededForNext} XP to level {progress.level + 1}
            </p>
          </div>
        </Card>
        <Card className="rise-in rise-in-2">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-amber-soft)]">
              <Flame size={22} className="text-[#c76f00]" aria-hidden="true" />
            </span>
            <div>
              <p className="tnum text-3xl font-semibold leading-none">{game.streakDays}</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">{t.common.dayStreak}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--ink-secondary)]">
            Longest ever: {game.longestStreakDays} days. Streaks add up to +50% bonus XP.
          </p>
        </Card>
        <Card className="rise-in rise-in-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-teal-soft)]">
              <Trophy size={22} className="text-[var(--brand-teal)]" aria-hidden="true" />
            </span>
            <div>
              <p className="tnum text-3xl font-semibold leading-none">{unlocked.length}</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">badges earned</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--ink-secondary)]">
            {locked.length} more waiting — each one is a real health habit, not busywork.
          </p>
        </Card>
      </div>

      {/* Weekly missions */}
      <section aria-labelledby="missions">
        <SectionHeader
          title="This week's missions"
          description="Fresh goals every Monday, sized to your recent activity."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {game.weeklyMissions.map((m, i) => {
            const pct = Math.min(100, Math.round((m.current / m.target) * 100));
            return (
              <Card key={m.id} className={`rise-in rise-in-${i + 1}`}>
                <div className="flex items-start justify-between gap-2">
                  <Target size={17} className="text-[var(--brand-sky)]" aria-hidden="true" />
                  <Badge tone="violet">+{m.xp} XP</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold">{m.title}</p>
                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-inset)]"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={m.title}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--brand-sky)] to-[var(--brand-teal)] transition-[width] duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="tnum mt-1.5 text-xs text-[var(--ink-muted)]">
                  {m.current.toLocaleString("en-IN")} / {m.target.toLocaleString("en-IN")} · {pct}%
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section aria-labelledby="badges">
        <SectionHeader title="Badges" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {achievements.map((a, i) => {
            const Icon = ICONS[a.icon] ?? Trophy;
            const isUnlocked = !!a.unlockedOn;
            const pct = a.progress ? Math.round((a.progress.current / a.progress.target) * 100) : 0;
            return (
              <Card
                key={a.id}
                className={cn(`rise-in rise-in-${Math.min(i + 1, 4)} text-center`, !isUnlocked && "opacity-80")}
              >
                <span
                  className={cn(
                    "mx-auto flex h-14 w-14 items-center justify-center rounded-2xl",
                    isUnlocked
                      ? "bg-gradient-to-br from-[var(--brand-violet)] to-[var(--brand-sky)] text-white shadow-md"
                      : "bg-[var(--surface-inset)] text-[var(--ink-muted)]",
                  )}
                >
                  {isUnlocked ? <Icon size={24} aria-hidden="true" /> : <Lock size={20} aria-hidden="true" />}
                </span>
                <p className="mt-3 text-sm font-semibold">{a.title}</p>
                <p className="mt-1 text-xs leading-snug text-[var(--ink-secondary)]">{a.description}</p>
                {isUnlocked ? (
                  <Badge tone="mint" className="mt-2.5">
                    {formatDate(a.unlockedOn!)} · +{a.xp} XP
                  </Badge>
                ) : a.progress ? (
                  <div className="mt-2.5">
                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-inset)]"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${a.title} progress`}
                    >
                      <div className="h-full rounded-full bg-[var(--brand-violet)]" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="tnum mt-1 text-[11px] text-[var(--ink-muted)]">
                      {a.progress.current} / {a.progress.target}
                    </p>
                  </div>
                ) : (
                  <Badge tone="neutral" className="mt-2.5">
                    +{a.xp} XP
                  </Badge>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
