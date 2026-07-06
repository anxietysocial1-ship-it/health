"use client";

import {
  Contact,
  Droplets,
  Eye,
  HeartHandshake,
  Phone,
  Ruler,
  Scale,
  ShieldCheck,
  Smile,
  Syringe,
  TriangleAlert,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import { repository } from "@/lib/data/repository";
import { ageFromDob, computeBmi } from "@/lib/health/bmi";
import { useI18n } from "@/lib/i18n/provider";
import { formatDate } from "@/lib/utils";
import type { Severity } from "@/lib/types";

const SEVERITY_TONE: Record<Severity, BadgeTone> = {
  mild: "mint",
  moderate: "amber",
  severe: "critical",
};

const BMI_LABEL: Record<string, string> = {
  underweight: "Underweight",
  healthy: "Healthy range",
  overweight: "Overweight",
  obese: "Obese range",
};

export default function ProfilePage() {
  const { t } = useI18n();
  const profile = repository.getProfile();
  const allergies = repository.getAllergies();
  const vaccinations = repository.getVaccinations();
  const surgeries = repository.getSurgeries();
  const vision = repository.getVisionPrescriptions()[0];
  const dental = repository.getDentalRecords();
  const conditions = repository.getConditions();
  const bmi = computeBmi(profile.heightCm, profile.weightKg);
  const age = ageFromDob(profile.dateOfBirth);

  const vitalsFacts = [
    { icon: Droplets, label: "Blood group", value: profile.bloodGroup },
    { icon: Ruler, label: "Height", value: `${profile.heightCm} cm` },
    { icon: Scale, label: "Weight", value: `${profile.weightKg} kg` },
    { icon: HeartHandshake, label: "Organ donor", value: profile.organDonor ? "Yes" : "No" },
  ];

  const lifestyle = [
    { label: "Smoking", value: profile.lifestyle.smoking },
    { label: "Alcohol", value: profile.lifestyle.alcohol },
    { label: "Diet", value: profile.lifestyle.diet },
    { label: "Exercise", value: `${profile.lifestyle.exerciseDaysPerWeek} days/week` },
    { label: "Sleep target", value: `${profile.lifestyle.sleepTargetHours} h` },
    { label: "Occupation", value: profile.lifestyle.occupation },
    { label: "Stress", value: profile.lifestyle.stressLevel },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title={t.nav.profile} description="Your medical identity — the facts any doctor needs first." />

      {/* Identity card */}
      <Card className="rise-in">
        <div className="flex flex-wrap items-center gap-5">
          <span
            aria-hidden="true"
            className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[var(--brand-violet)] to-[var(--brand-sky)] text-2xl font-semibold text-white shadow-lg"
          >
            {profile.avatarSeed}
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold">{profile.fullName}</h2>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
              {age} years · {profile.gender} · born {formatDate(profile.dateOfBirth)}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone="sky">Medical ID · {profile.id.replace("usr_", "HS-").toUpperCase()}</Badge>
              {profile.organDonor && <Badge tone="mint">Organ donor</Badge>}
            </div>
          </div>
          <div className="ms-auto grid grid-cols-2 gap-3 sm:grid-cols-4">
            {vitalsFacts.map((f) => (
              <div key={f.label} className="rounded-2xl bg-[var(--surface-inset)]/70 px-4 py-3 text-center">
                <f.icon size={16} className="mx-auto text-[var(--ink-muted)]" aria-hidden="true" />
                <p className="tnum mt-1 text-sm font-semibold">{f.value}</p>
                <p className="text-[11px] text-[var(--ink-muted)]">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--brand-teal-soft)]/60 px-4 py-3">
          <p className="text-sm">
            <span className="font-semibold">BMI {bmi.value}</span>
            <span className="ms-2 text-[var(--ink-secondary)]">{BMI_LABEL[bmi.category]}</span>
          </p>
          <div className="h-1.5 min-w-40 flex-1 overflow-hidden rounded-full bg-white/70" aria-hidden="true">
            <div
              className="h-full rounded-full bg-[var(--brand-teal)]"
              style={{ width: `${Math.min(100, (bmi.value / 40) * 100)}%` }}
            />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Emergency contacts & insurance */}
        <section>
          <SectionHeader title="Emergency contacts & insurance" />
          <Card className="space-y-4">
            <ul className="space-y-2.5">
              {profile.emergencyContacts.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand-rose-soft)]">
                    <Phone size={15} className="text-[var(--brand-rose)]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      {c.name}
                      {c.isPrimary && <Badge tone="rose" className="ms-2">Primary</Badge>}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {c.relationship} · {c.phone}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {profile.insurance.map((ins) => (
              <div key={ins.id} className="flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] p-3">
                <ShieldCheck size={17} className="mt-0.5 text-[var(--brand-mint)]" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-medium">
                    {ins.provider} · ₹{(ins.sumInsuredInr / 100000).toFixed(0)} lakh cover
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {ins.policyNumber} · renews {formatDate(ins.renewalDate)}
                  </p>
                </div>
              </div>
            ))}
          </Card>
        </section>

        {/* Allergies */}
        <section>
          <SectionHeader title="Allergies" description="Severe entries appear on your emergency card automatically." />
          <Card>
            <ul className="space-y-3">
              {allergies.map((a) => (
                <li key={a.id} className="rounded-xl border border-[var(--border-hairline)] p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <TriangleAlert
                      size={15}
                      className={a.severity === "severe" ? "text-[var(--status-critical)]" : "text-[var(--brand-amber)]"}
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold">{a.allergen}</p>
                    <Badge tone={SEVERITY_TONE[a.severity]}>{a.severity}</Badge>
                    <Badge tone="neutral">{a.type}</Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">{a.reaction}</p>
                  {a.emergencyInstructions && (
                    <p className="mt-2 rounded-lg bg-[var(--status-critical-soft)] px-2.5 py-1.5 text-xs font-medium text-[#a32e2e]">
                      {a.emergencyInstructions}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Vaccinations */}
        <section>
          <SectionHeader title="Vaccinations" />
          <Card>
            <ul className="divide-y divide-[var(--border-hairline)]">
              {vaccinations.map((v) => (
                <li key={v.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-violet-soft)]">
                    <Syringe size={15} className="text-[var(--brand-violet)]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {v.vaccine} <span className="font-normal text-[var(--ink-muted)]">· {v.disease}</span>
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {v.doseLabel}
                      {v.facility && ` · ${v.facility}`}
                    </p>
                  </div>
                  {v.administeredOn ? (
                    <Badge tone="mint">{formatDate(v.administeredOn)}</Badge>
                  ) : (
                    <Badge tone="amber">Due {v.dueOn && formatDate(v.dueOn)}</Badge>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Conditions & surgeries */}
        <section>
          <SectionHeader title="Conditions & surgeries" />
          <Card className="space-y-3">
            {conditions.map((c) => (
              <div key={c.id} className="rounded-xl border border-[var(--border-hairline)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{c.name}</p>
                  <Badge tone={c.status === "resolved" ? "mint" : c.status === "managed" ? "sky" : "amber"}>
                    {c.status === "resolved" ? t.common.resolved : c.status === "managed" ? t.common.managed : t.common.active}
                  </Badge>
                  {c.isChronic && <Badge tone="neutral">Chronic</Badge>}
                </div>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  {formatDate(c.diagnosedOn)}
                  {c.resolvedOn && ` → ${formatDate(c.resolvedOn)}`} · {c.doctor} · {c.hospital}
                </p>
                <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">{c.treatmentSummary}</p>
              </div>
            ))}
            {surgeries.map((s) => (
              <div key={s.id} className="rounded-xl border border-[var(--border-hairline)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{s.procedure}</p>
                  <Badge tone="rose">Surgery</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  {formatDate(s.performedOn)} · {s.surgeon} · {s.hospital}
                </p>
                <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
                  {s.outcome} · recovery {s.recoveryWeeks} weeks
                </p>
              </div>
            ))}
          </Card>
        </section>

        {/* Vision */}
        <section>
          <SectionHeader title="Vision" description={`Last exam ${formatDate(vision.examinedOn)}`} />
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Eye size={16} className="text-[var(--brand-sky)]" aria-hidden="true" />
              <p className="text-sm text-[var(--ink-secondary)]">{vision.examiner}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[360px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                    <th scope="col" className="pb-2 text-start font-medium">Eye</th>
                    <th scope="col" className="pb-2 text-end font-medium">Sphere</th>
                    <th scope="col" className="pb-2 text-end font-medium">Cylinder</th>
                    <th scope="col" className="pb-2 text-end font-medium">Axis</th>
                    <th scope="col" className="pb-2 text-end font-medium">Pressure</th>
                  </tr>
                </thead>
                <tbody>
                  {(["rightEye", "leftEye"] as const).map((eye) => (
                    <tr key={eye} className="border-b border-[var(--border-hairline)] last:border-0">
                      <td className="py-2 font-medium">{eye === "rightEye" ? "Right (OD)" : "Left (OS)"}</td>
                      <td className="tnum py-2 text-end">{vision[eye].sphere.toFixed(2)}</td>
                      <td className="tnum py-2 text-end">{vision[eye].cylinder.toFixed(2)}</td>
                      <td className="tnum py-2 text-end">{vision[eye].axis}°</td>
                      <td className="tnum py-2 text-end">
                        {vision.eyePressureMmHg ? `${vision.eyePressureMmHg[eye === "rightEye" ? "right" : "left"]} mmHg` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {vision.notes && <p className="mt-3 text-xs text-[var(--ink-secondary)]">{vision.notes}</p>}
          </Card>
        </section>

        {/* Dental */}
        <section>
          <SectionHeader title="Dental" />
          <Card>
            <ul className="space-y-3">
              {dental.map((d) => (
                <li key={d.id} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-sky-soft)]">
                    <Smile size={15} className="text-[var(--brand-sky)]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      {d.procedure}
                      {d.teeth.length > 0 && (
                        <span className="ms-2 text-xs font-normal text-[var(--ink-muted)]">
                          tooth {d.teeth.join(", ")}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {formatDate(d.visitedOn)} · {d.dentist}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{d.notes}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>

      {/* Lifestyle */}
      <section>
        <SectionHeader title="Lifestyle" description="Context that makes every other number meaningful." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {lifestyle.map((l, i) => (
            <Card key={l.label} className={`rise-in rise-in-${Math.min(i + 1, 4)} text-center`}>
              <p className="text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">{l.label}</p>
              <p className="mt-1 text-sm font-semibold capitalize">{l.value}</p>
            </Card>
          ))}
        </div>
      </section>

      <p className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
        <Contact size={13} aria-hidden="true" />
        Family member profiles (children, parents, seniors) arrive with Milestone 4 — one account, separate consented records.
      </p>
    </div>
  );
}
