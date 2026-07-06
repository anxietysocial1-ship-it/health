"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Flame,
  Footprints,
  HeartPulse,
  Lightbulb,
  Moon,
  Pill,
  Scale,
  Sparkles,
  Stethoscope,
  Syringe,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Sparkline } from "@/components/charts/sparkline";
import { AdherenceHeatmap } from "@/components/charts/adherence-heatmap";
import { adherenceByDay } from "@/lib/health/adherence";
import { repository } from "@/lib/data/repository";
import { useI18n } from "@/lib/i18n/provider";
import { formatDate, isoToday } from "@/lib/utils";
import type { InsightKind } from "@/lib/types";

const INSIGHT_TONE: Record<InsightKind, { tone: BadgeTone; label: string }> = {
  informational: { tone: "sky", label: "Insight" },
  wellness: { tone: "mint", label: "Wellness tip" },
  consult: { tone: "amber", label: "Discuss with your doctor" },
};

function greetingKey(): "greetingMorning" | "greetingAfternoon" | "greetingEvening" {
  const h = new Date().getHours();
  if (h < 12) return "greetingMorning";
  if (h < 17) return "greetingAfternoon";
  return "greetingEvening";
}

export default function DashboardPage() {
  const { t } = useI18n();
  const profile = repository.getProfile();
  const score = repository.getHealthScore();
  const age = repository.getBiologicalAge();
  const game = repository.getGamification();
  const insights = repository.getInsights();
  const meds = repository.getActiveMedications();
  const doseLogs = repository.getDoseLogs();
  const today = isoToday();

  const spark = (metric: Parameters<typeof repository.getVitals>[0]) =>
    repository.getVitals(metric, 14).map((s) => s.value);

  const latest = (metric: Parameters<typeof repository.getVitals>[0]) => {
    const series = repository.getVitals(metric);
    return series[series.length - 1]?.value ?? 0;
  };

  const stats = [
    { icon: Footprints, label: t.dashboard.steps, value: latest("steps").toLocaleString("en-IN"), unit: "", color: "var(--series-1)", values: spark("steps") },
    { icon: Moon, label: t.dashboard.sleep, value: latest("sleepHours").toFixed(1), unit: "h", color: "var(--series-5)", values: spark("sleepHours") },
    { icon: HeartPulse, label: t.dashboard.restingHr, value: String(latest("restingHr")), unit: "bpm", color: "var(--series-6)", values: spark("restingHr") },
    { icon: Scale, label: "Weight", value: latest("weightKg").toFixed(1), unit: "kg", color: "var(--series-2)", values: spark("weightKg") },
  ];

  const subScores = [
    { label: t.dashboard.sleep, value: score.sleep },
    { label: t.dashboard.activity, value: score.activity },
    { label: t.dashboard.heart, value: score.heart },
    { label: t.dashboard.adherence, value: score.adherence },
    { label: t.dashboard.stress, value: score.stress },
  ];

  const upcoming = repository
    .getTimeline()
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <header className="rise-in">
        <p className="text-sm text-[var(--ink-muted)]">{formatDate(today)}</p>
        <h1 className="mt-0.5 text-[28px] font-semibold leading-tight tracking-[-0.01em]">
          {t.dashboard[greetingKey()]}, {profile.fullName.split(" ")[0]}{" "}
          <span aria-hidden="true">👋</span>
        </h1>
      </header>

      {/* Score row */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rise-in rise-in-1 md:col-span-2">
          <div className="flex flex-wrap items-center gap-6">
            <ProgressRing
              value={score.overall}
              size={140}
              strokeWidth={12}
              color="var(--brand-teal)"
              label={t.dashboard.healthScore}
              sublabel="/100"
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold">{t.dashboard.healthScore}</h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">{score.factors[0]}.</p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
                {subScores.map((s) => (
                  <div key={s.label} className="flex items-center justify-between gap-2 sm:block">
                    <dt className="text-xs text-[var(--ink-muted)]">{s.label}</dt>
                    <dd className="flex items-center gap-2">
                      <span className="tnum text-sm font-semibold">{s.value}</span>
                      <span className="h-1 w-full max-w-16 overflow-hidden rounded-full bg-[var(--surface-inset)]">
                        <span
                          className="block h-full rounded-full bg-[var(--brand-teal)]"
                          style={{ width: `${s.value}%` }}
                        />
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="rise-in rise-in-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                  {t.dashboard.biologicalAge}
                </p>
                <p className="mt-1 text-3xl font-semibold leading-none">
                  {age.biological}
                  <span className="ms-1 text-sm font-normal text-[var(--ink-secondary)]">
                    {t.dashboard.years}
                  </span>
                </p>
                {age.biological < age.chronological && (
                  <p className="mt-1 text-xs text-[var(--status-good-text)]">
                    {(age.chronological - age.biological).toFixed(1)} younger than your calendar age
                  </p>
                )}
              </div>
              <Sparkles size={18} className="text-[var(--brand-violet)]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[11px] leading-snug text-[var(--ink-muted)]">
              {t.common.estimateNote}
            </p>
          </Card>
          <Card className="rise-in rise-in-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-amber-soft)]">
                <Flame size={18} className="text-[#c76f00]" aria-hidden="true" />
              </span>
              <div>
                <p className="tnum text-xl font-semibold leading-none">{game.streakDays} days</p>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  Streak · best {game.longestStreakDays}
                </p>
              </div>
              <Link
                href="/achievements"
                className="ms-auto text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                aria-label="Open achievements"
              >
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Vitals strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Card key={s.label} interactive className={`rise-in rise-in-${Math.min(i + 1, 4)}`}>
            <Link href="/vitals" className="block">
              <div className="flex items-center gap-2 text-[var(--ink-muted)]">
                <s.icon size={15} aria-hidden="true" />
                <span className="text-xs font-medium">{s.label}</span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2">
                <p className="tnum text-2xl font-semibold leading-none">
                  {s.value}
                  {s.unit && (
                    <span className="ms-0.5 text-sm font-normal text-[var(--ink-secondary)]">
                      {s.unit}
                    </span>
                  )}
                </p>
                <Sparkline values={s.values} color={s.color} width={72} height={24} />
              </div>
            </Link>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Today's medicines */}
        <Card className="rise-in rise-in-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Pill size={17} className="text-[var(--brand-teal)]" aria-hidden="true" />
              {t.dashboard.todaysMedicines}
            </h2>
            <Link href="/medications" className="text-xs font-medium text-[var(--brand-sky)]">
              {t.common.viewAll}
            </Link>
          </div>
          <ul className="space-y-2">
            {meds.map((m) => {
              const takenToday = doseLogs.some(
                (l) => l.medicationId === m.id && l.date === today && l.status === "taken",
              );
              return (
                <li
                  key={m.id}
                  className="flex items-center gap-3 rounded-xl bg-[var(--surface-inset)]/60 px-3 py-2.5"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${
                      takenToday
                        ? "bg-[var(--brand-mint-soft)] text-[#1d7442]"
                        : "bg-white text-[var(--ink-muted)] ring-1 ring-[var(--border-strong)]"
                    }`}
                  >
                    {takenToday ? "✓" : "·"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{m.name}</p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {m.dosage} · {m.slots.join(" & ")}
                      {m.foodRelation !== "any" && ` · ${m.foodRelation.replace("-", " ")}`}
                    </p>
                  </div>
                  <span className="text-xs text-[var(--ink-muted)]">
                    {takenToday ? "Taken" : "Due tonight"}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4">
            <p className="mb-2 text-xs font-medium text-[var(--ink-muted)]">Last 28 days</p>
            <AdherenceHeatmap days={adherenceByDay(doseLogs)} />
          </div>
        </Card>

        <div className="space-y-4">
          {/* Insights */}
          <Card className="rise-in rise-in-3">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
              <Lightbulb size={17} className="text-[var(--brand-amber)]" aria-hidden="true" />
              {t.dashboard.insights}
            </h2>
            <ul className="space-y-3">
              {insights.map((ins) => (
                <li key={ins.id} className="rounded-xl border border-[var(--border-hairline)] p-3">
                  <Badge tone={INSIGHT_TONE[ins.kind].tone}>{INSIGHT_TONE[ins.kind].label}</Badge>
                  <p className="mt-2 text-sm font-medium">{ins.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">{ins.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-[var(--ink-muted)]">{t.common.aiDisclaimer}</p>
          </Card>

          {/* Upcoming care */}
          <Card className="rise-in rise-in-4">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
              <CalendarClock size={17} className="text-[var(--brand-violet)]" aria-hidden="true" />
              {t.dashboard.upcomingCare}
            </h2>
            <ul className="space-y-2.5">
              {upcoming.map((e) => (
                <li key={e.id} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-violet-soft)]">
                    {e.type === "vaccination" ? (
                      <Syringe size={15} className="text-[var(--brand-violet)]" aria-hidden="true" />
                    ) : (
                      <Stethoscope size={15} className="text-[var(--brand-violet)]" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {formatDate(e.date)} · {e.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
