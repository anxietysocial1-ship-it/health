"use client";

import { useState } from "react";
import {
  Baby,
  FileText,
  HeartPulse,
  Scissors,
  Stethoscope,
  Syringe,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { repository } from "@/lib/data/repository";
import { useI18n } from "@/lib/i18n/provider";
import { cn, formatDate, isoToday } from "@/lib/utils";
import type { TimelineEventType } from "@/lib/types";

const TYPE_META: Record<
  TimelineEventType,
  { label: string; tone: BadgeTone; icon: typeof Stethoscope; iconBg: string; iconColor: string }
> = {
  diagnosis: { label: "Diagnosis", tone: "amber", icon: Stethoscope, iconBg: "var(--brand-amber-soft)", iconColor: "#8a5b00" },
  recovery: { label: "Recovery", tone: "mint", icon: TrendingUp, iconBg: "var(--brand-mint-soft)", iconColor: "#1d7442" },
  surgery: { label: "Surgery", tone: "rose", icon: Scissors, iconBg: "var(--brand-rose-soft)", iconColor: "#a83355" },
  vaccination: { label: "Vaccination", tone: "violet", icon: Syringe, iconBg: "var(--brand-violet-soft)", iconColor: "#4d3fa3" },
  visit: { label: "Visit", tone: "sky", icon: Stethoscope, iconBg: "var(--brand-sky-soft)", iconColor: "#1a5cae" },
  report: { label: "Report", tone: "teal", icon: FileText, iconBg: "var(--brand-teal-soft)", iconColor: "#0b6f66" },
  milestone: { label: "Milestone", tone: "neutral", icon: Baby, iconBg: "var(--surface-inset)", iconColor: "var(--ink-secondary)" },
  medication: { label: "Medicine", tone: "teal", icon: HeartPulse, iconBg: "var(--brand-teal-soft)", iconColor: "#0b6f66" },
};

const FILTERS: { key: TimelineEventType | "all"; label: string }[] = [
  { key: "all", label: "Everything" },
  { key: "diagnosis", label: "Diagnoses" },
  { key: "surgery", label: "Surgeries" },
  { key: "vaccination", label: "Vaccinations" },
  { key: "report", label: "Reports" },
  { key: "visit", label: "Visits" },
];

/** The lifelong medical timeline — birth to today, filterable by event type. */
export default function TimelinePage() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<TimelineEventType | "all">("all");
  const events = repository.getTimeline().filter((e) => filter === "all" || e.type === filter);
  const today = isoToday();

  // Group by year for visual chunking.
  const byYear = new Map<string, typeof events>();
  for (const e of events) {
    const year = e.date.slice(0, 4);
    byYear.set(year, [...(byYear.get(year) ?? []), e]);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.nav.timeline}
        description="Your complete medical story — every diagnosis, recovery, surgery, vaccine and report from birth until today."
      />

      <div className="rise-in flex flex-wrap gap-2" role="group" aria-label="Filter events">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              filter === f.key
                ? "border-transparent bg-[var(--ink-primary)] text-white"
                : "border-[var(--border-hairline)] bg-white/70 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-8">
        {[...byYear.entries()].map(([year, yearEvents]) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <h2
              id={`year-${year}`}
              className="rise-in sticky top-16 z-10 mb-3 inline-block rounded-full border border-[var(--border-hairline)] bg-white/80 px-4 py-1 text-sm font-semibold backdrop-blur"
            >
              {year}
            </h2>
            <ol className="relative ms-4 space-y-4 border-s-2 border-[var(--border-hairline)] ps-6">
              {yearEvents.map((e) => {
                const meta = TYPE_META[e.type];
                const isFuture = e.date > today;
                return (
                  <li key={e.id} className="rise-in relative">
                    <span
                      aria-hidden="true"
                      className="absolute -start-[37px] top-4 flex h-9 w-9 items-center justify-center rounded-full ring-4 ring-[var(--surface-page)]"
                      style={{ backgroundColor: meta.iconBg }}
                    >
                      <meta.icon size={16} style={{ color: meta.iconColor }} />
                    </span>
                    <Card interactive className={cn(isFuture && "border-dashed border-[var(--border-strong)]")}>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {isFuture && <Badge tone="neutral">{t.common.upcoming}</Badge>}
                        <time dateTime={e.date} className="ms-auto text-xs text-[var(--ink-muted)]">
                          {formatDate(e.date)}
                        </time>
                      </div>
                      <h3 className="mt-2 font-semibold">{e.title}</h3>
                      <p className="mt-1 text-sm text-[var(--ink-secondary)]">{e.detail}</p>
                    </Card>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
