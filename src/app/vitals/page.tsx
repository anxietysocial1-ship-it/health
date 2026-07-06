"use client";

import { useState } from "react";
import { Watch } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { TrendChart } from "@/components/charts/trend-chart";
import { repository } from "@/lib/data/repository";
import { useI18n } from "@/lib/i18n/provider";
import { cn, isoDaysAgo } from "@/lib/utils";
import type { VitalMetric } from "@/lib/types";

interface MetricDef {
  metric: VitalMetric;
  label: string;
  unit: string;
  color: string;
  decimals: number;
  ideal: string;
}

/** One chart per metric — never a dual axis. Colors follow the fixed series order. */
const METRICS: MetricDef[] = [
  { metric: "steps", label: "Steps", unit: "steps", color: "var(--series-1)", decimals: 0, ideal: "8,000+ per day" },
  { metric: "sleepHours", label: "Sleep", unit: "h", color: "var(--series-5)", decimals: 1, ideal: "7–9 hours" },
  { metric: "restingHr", label: "Resting heart rate", unit: "bpm", color: "var(--series-6)", decimals: 0, ideal: "55–68 bpm" },
  { metric: "hrv", label: "Heart-rate variability", unit: "ms", color: "var(--series-4)", decimals: 0, ideal: "higher is better" },
  { metric: "weightKg", label: "Weight", unit: "kg", color: "var(--series-2)", decimals: 1, ideal: "steady trend" },
  { metric: "systolicBp", label: "Blood pressure (systolic)", unit: "mmHg", color: "var(--series-3)", decimals: 0, ideal: "under 130" },
  { metric: "glucoseFasting", label: "Fasting glucose", unit: "mg/dL", color: "var(--series-1)", decimals: 0, ideal: "70–100" },
  { metric: "stressScore", label: "Stress", unit: "/100", color: "var(--series-5)", decimals: 0, ideal: "lower is calmer" },
  { metric: "spo2", label: "Blood oxygen (SpO₂)", unit: "%", color: "var(--series-2)", decimals: 1, ideal: "95%+" },
];

const RANGES = [
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
] as const;

export default function VitalsPage() {
  const { t } = useI18n();
  const [days, setDays] = useState<number>(90);
  const [selected, setSelected] = useState<MetricDef>(METRICS[0]);
  const wearables = repository.getWearables();
  const connected = wearables.filter((w) => w.status === "connected");

  const cutoff = isoDaysAgo(days);
  const series = repository
    .getVitals(selected.metric)
    .filter((s) => s.date >= cutoff)
    .map((s) => ({ date: s.date, value: s.value }));

  const latest = series[series.length - 1];
  const first = series[0];
  const delta = latest && first ? latest.value - first.value : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.nav.vitals}
        description="Trends from your connected devices and manual entries. Tap a metric to explore it."
      >
        <div className="flex items-center gap-2">
          {connected.map((w) => (
            <Badge key={w.id} tone="mint">
              <Watch size={12} aria-hidden="true" /> Garmin · synced today
            </Badge>
          ))}
        </div>
      </PageHeader>

      {/* Metric picker — one filter row above the chart */}
      <div className="rise-in flex flex-wrap gap-2" role="tablist" aria-label="Choose metric">
        {METRICS.map((m) => (
          <button
            key={m.metric}
            type="button"
            role="tab"
            aria-selected={selected.metric === m.metric}
            onClick={() => setSelected(m)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              selected.metric === m.metric
                ? "border-transparent bg-[var(--ink-primary)] text-white"
                : "border-[var(--border-hairline)] bg-white/70 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <Card className="rise-in rise-in-1">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{selected.label}</h2>
            {/* Direct label of the latest value — text relief for sub-3:1 series colors */}
            <p className="tnum mt-1 text-3xl font-semibold">
              {latest
                ? latest.value.toLocaleString("en-IN", {
                    minimumFractionDigits: selected.decimals,
                    maximumFractionDigits: selected.decimals,
                  })
                : "—"}
              <span className="ms-1 text-sm font-normal text-[var(--ink-secondary)]">
                {selected.unit}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              {delta !== 0 && (
                <span className={delta < 0 ? "text-[var(--status-good-text)]" : ""}>
                  {delta > 0 ? "+" : ""}
                  {delta.toFixed(selected.decimals)} over this period ·{" "}
                </span>
              )}
              Ideal: {selected.ideal}
            </p>
          </div>
          <div className="flex gap-1 rounded-full border border-[var(--border-hairline)] bg-white/70 p-1" role="group" aria-label="Time range">
            {RANGES.map((r) => (
              <button
                key={r.days}
                type="button"
                aria-pressed={days === r.days}
                onClick={() => setDays(r.days)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  days === r.days ? "bg-[var(--ink-primary)] text-white" : "text-[var(--ink-secondary)]",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <TrendChart data={series} color={selected.color} unit={selected.unit} decimals={selected.decimals} height={300} />
      </Card>

      {/* Wearable ecosystem */}
      <section aria-labelledby="devices">
        <h2 id="devices" className="mb-3 text-lg font-semibold">
          Devices & sources
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {wearables.map((w, i) => (
            <Card key={w.id} className={cn("rise-in text-center", `rise-in-${Math.min(i + 1, 4)}`)}>
              <p className="text-sm font-medium capitalize">{w.provider.replace(/-/g, " ")}</p>
              {w.status === "connected" ? (
                <Badge tone="mint" className="mt-2">Connected</Badge>
              ) : (
                <Badge tone="neutral" className="mt-2">Available</Badge>
              )}
            </Card>
          ))}
        </div>
        <p className="mt-3 text-xs text-[var(--ink-muted)]">
          Integrations use official APIs and import pipelines only (Apple Health export, Health
          Connect, Garmin / Fitbit / Oura OAuth) — rollout in Milestone 3.
        </p>
      </section>
    </div>
  );
}
