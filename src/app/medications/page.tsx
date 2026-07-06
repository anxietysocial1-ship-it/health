"use client";

import { AlertTriangle, Clock, Pill, RefreshCw, Sun, Sunset, Moon as MoonIcon, Utensils } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import { AdherenceHeatmap } from "@/components/charts/adherence-heatmap";
import { adherenceByDay, summarizeAdherence } from "@/lib/health/adherence";
import { repository } from "@/lib/data/repository";
import { useI18n } from "@/lib/i18n/provider";
import { daysBetween, formatDate, isoToday } from "@/lib/utils";
import type { DoseSlot } from "@/lib/types";

const SLOT_META: Record<DoseSlot, { label: string; icon: typeof Sun }> = {
  morning: { label: "Morning", icon: Sun },
  afternoon: { label: "Afternoon", icon: Sunset },
  night: { label: "Night", icon: MoonIcon },
};

export default function MedicationsPage() {
  const { t } = useI18n();
  const active = repository.getActiveMedications();
  const past = repository.getPastMedications();
  const logs = repository.getDoseLogs();
  const summary = summarizeAdherence(logs);
  const missed = logs.filter((l) => l.status === "missed").slice(-5).reverse();
  const medName = (id: string) => repository.getMedications().find((m) => m.id === id)?.name ?? id;

  return (
    <div className="space-y-8">
      <PageHeader
        title={t.nav.medications}
        description="Your current schedule, refills, adherence and full medicine history — with interaction warnings where they matter."
      />

      {/* Adherence overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rise-in rise-in-1">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">
            28-day adherence
          </p>
          <p className="tnum mt-1 text-3xl font-semibold">{summary.pct}%</p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {summary.taken} taken · {summary.missed} missed of {summary.scheduled} scheduled
          </p>
        </Card>
        <Card className="rise-in rise-in-2 md:col-span-2">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">
            Daily pattern
          </p>
          <AdherenceHeatmap days={adherenceByDay(logs)} />
        </Card>
      </div>

      {/* Active medicines */}
      <section aria-labelledby="active-meds">
        <SectionHeader title="Current medicines" description={`${active.length} active`} />
        <div className="grid gap-4 md:grid-cols-2">
          {active.map((m, i) => {
            const refillDays = m.refillDueOn ? daysBetween(isoToday(), m.refillDueOn) : null;
            return (
              <Card key={m.id} className={`rise-in rise-in-${Math.min(i + 1, 4)}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-teal-soft)]">
                      <Pill size={19} className="text-[var(--brand-teal)]" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{m.name}</h3>
                      <p className="text-xs text-[var(--ink-muted)]">{m.genericName}</p>
                    </div>
                  </div>
                  <Badge tone="teal">{m.purpose}</Badge>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {m.slots.map((slot) => {
                    const Meta = SLOT_META[slot];
                    return (
                      <Badge key={slot} tone="sky">
                        <Meta.icon size={12} aria-hidden="true" /> {Meta.label}
                      </Badge>
                    );
                  })}
                  {m.foodRelation !== "any" && (
                    <Badge tone="violet">
                      <Utensils size={12} aria-hidden="true" /> {m.foodRelation.replace("-", " ")}
                    </Badge>
                  )}
                  <span className="text-xs text-[var(--ink-muted)]">{m.dosage}</span>
                </div>

                <p className="mt-3 text-xs text-[var(--ink-secondary)]">
                  Prescribed by {m.prescribedBy} · since {formatDate(m.startedOn)}
                </p>

                {refillDays !== null && (
                  <p
                    className={`mt-3 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${
                      refillDays <= 10
                        ? "bg-[var(--brand-amber-soft)] text-[#8a5b00]"
                        : "bg-[var(--surface-inset)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    <RefreshCw size={13} aria-hidden="true" />
                    Refill in {refillDays} days
                    {typeof m.pillsRemaining === "number" && ` · ${m.pillsRemaining} left`}
                  </p>
                )}

                {m.interactionWarnings.map((w) => (
                  <p
                    key={w}
                    className="mt-2 flex items-start gap-1.5 rounded-lg bg-[var(--status-critical-soft)] px-2.5 py-1.5 text-xs text-[#a32e2e]"
                  >
                    <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                    {w}
                  </p>
                ))}
              </Card>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Missed tracker */}
        <section aria-labelledby="missed-doses">
          <SectionHeader
            title="Recently missed"
            description="No guilt — just a gentle record so patterns are visible."
          />
          <Card>
            {missed.length === 0 ? (
              <p className="py-4 text-center text-sm text-[var(--ink-muted)]">
                Nothing missed recently. Beautifully consistent. 🎉
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {missed.map((l) => (
                  <li key={l.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <Clock size={15} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                    <span className="text-sm">{medName(l.medicationId)}</span>
                    <span className="ms-auto text-xs text-[var(--ink-muted)]">
                      {formatDate(l.date)} · {l.slot}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>

        {/* Past medicines */}
        <section aria-labelledby="past-meds">
          <SectionHeader title="Past medicines" description="Completed courses stay in your record." />
          <Card>
            <ul className="divide-y divide-[var(--border-hairline)]">
              {past.map((m) => (
                <li key={m.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{m.name}</p>
                    <Badge tone="neutral">
                      {formatDate(m.startedOn)} → {m.endedOn ? formatDate(m.endedOn) : ""}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    {m.genericName} · {m.purpose} · {m.prescribedBy}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </div>
  );
}
