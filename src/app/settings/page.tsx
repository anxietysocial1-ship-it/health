"use client";

import { useState } from "react";
import {
  Bell,
  Database,
  Download,
  Fingerprint,
  Globe,
  KeyRound,
  Languages,
  ScrollText,
  Shield,
  Smartphone,
  Trash2,
  Watch,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import { locales } from "@/lib/i18n/dictionaries";
import { useI18n } from "@/lib/i18n/provider";
import { repository } from "@/lib/data/repository";
import { cn, formatDate } from "@/lib/utils";

function Toggle({
  label,
  description,
  defaultOn = false,
}: {
  label: string;
  description: string;
  defaultOn?: boolean;
}) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-[var(--ink-muted)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn(!on)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
          on ? "bg-[var(--brand-teal)]" : "bg-[var(--chart-axis)]",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
            on ? "translate-x-[22px]" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { t, locale, setLocale } = useI18n();
  const consents = repository.getConsents();
  const wearables = repository.getWearables();

  return (
    <div className="space-y-8">
      <PageHeader title={t.nav.settings} description="Your data, your rules — language, privacy, devices and export." />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Language */}
        <section>
          <SectionHeader title="Language" description="Detected from your browser on first visit; saved to this device and your profile." />
          <Card>
            <div className="flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
              <Languages size={16} aria-hidden="true" /> Interface language
            </div>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Interface language">
              {locales.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  role="radio"
                  aria-checked={locale === l.code}
                  onClick={() => setLocale(l.code)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    locale === l.code
                      ? "border-transparent bg-[var(--ink-primary)] text-white"
                      : "border-[var(--border-hairline)] bg-white/70 text-[var(--ink-secondary)]",
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <Globe size={13} aria-hidden="true" /> Architecture supports 100+ languages and RTL scripts;
              more locales land with Milestone 5.
            </p>
          </Card>
        </section>

        {/* Notifications */}
        <section>
          <SectionHeader title="Notifications" description="Prioritised by importance — never spam." />
          <Card className="divide-y divide-[var(--border-hairline)]">
            <div className="flex items-center gap-2 pb-1 text-sm text-[var(--ink-secondary)]">
              <Bell size={16} aria-hidden="true" /> Smart reminders
            </div>
            <Toggle label="Medicine reminders" description="Morning and night doses, plus refill alerts" defaultOn />
            <Toggle label="Appointments & vaccines" description="Follow-ups, due vaccinations, test schedules" defaultOn />
            <Toggle label="Habit nudges" description="Water, movement and sleep — gentle, adaptive timing" />
            <Toggle label="Insurance & renewals" description="Policy expiry and prescription validity" defaultOn />
          </Card>
        </section>

        {/* Security */}
        <section>
          <SectionHeader title="Security" description="Zero-trust: every access is authenticated, scoped and logged." />
          <Card className="divide-y divide-[var(--border-hairline)]">
            <div className="flex items-center gap-2 pb-1 text-sm text-[var(--ink-secondary)]">
              <Shield size={16} aria-hidden="true" /> Sign-in & sessions
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <KeyRound size={17} className="text-[var(--brand-sky)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">Passkey</p>
                  <p className="text-xs text-[var(--ink-muted)]">Primary sign-in method</p>
                </div>
              </div>
              <Badge tone="mint">Enabled</Badge>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Fingerprint size={17} className="text-[var(--brand-violet)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">Biometric unlock</p>
                  <p className="text-xs text-[var(--ink-muted)]">Face / fingerprint on supported devices</p>
                </div>
              </div>
              <Badge tone="mint">Enabled</Badge>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Smartphone size={17} className="text-[var(--brand-teal)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">Devices</p>
                  <p className="text-xs text-[var(--ink-muted)]">2 active sessions · revoke any time</p>
                </div>
              </div>
              <button type="button" className="text-xs font-medium text-[var(--brand-sky)]">
                Manage
              </button>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <ScrollText size={17} className="text-[var(--ink-secondary)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">Audit log</p>
                  <p className="text-xs text-[var(--ink-muted)]">Who saw your data, and when</p>
                </div>
              </div>
              <button type="button" className="text-xs font-medium text-[var(--brand-sky)]">
                View
              </button>
            </div>
          </Card>
        </section>

        {/* Consent management */}
        <section>
          <SectionHeader title="Consent & sharing" description="Explicit, scoped, revocable — as the DPDP Act requires." />
          <Card>
            <ul className="divide-y divide-[var(--border-hairline)]">
              {consents.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{c.grantee}</p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {c.scope.replace(/-/g, " ")} · since {formatDate(c.grantedOn)}
                      {c.expiresOn && ` · expires ${formatDate(c.expiresOn)}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs text-[var(--status-critical)] transition-colors hover:bg-[var(--status-critical-soft)]"
                  >
                    Revoke
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Connected devices */}
        <section>
          <SectionHeader title="Connected sources" />
          <Card>
            <ul className="divide-y divide-[var(--border-hairline)]">
              {wearables.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Watch size={17} className="text-[var(--ink-secondary)]" aria-hidden="true" />
                    <p className="text-sm font-medium capitalize">{w.provider.replace(/-/g, " ")}</p>
                  </div>
                  {w.status === "connected" ? (
                    <Badge tone="mint">Connected</Badge>
                  ) : (
                    <button type="button" className="text-xs font-medium text-[var(--brand-sky)]">
                      Connect
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Data rights */}
        <section>
          <SectionHeader title="Your data" description="Export everything, or leave without a trace." />
          <Card className="space-y-3">
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl border border-[var(--border-hairline)] p-3 text-start transition-colors hover:bg-[var(--surface-inset)]"
            >
              <Download size={17} className="text-[var(--brand-sky)]" aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium">Export my record</span>
                <span className="block text-xs text-[var(--ink-muted)]">
                  PDF summary · CSV tables · FHIR R4 bundle · encrypted backup
                </span>
              </span>
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl border border-[var(--border-hairline)] p-3 text-start transition-colors hover:bg-[var(--surface-inset)]"
            >
              <Database size={17} className="text-[var(--brand-teal)]" aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium">Version history</span>
                <span className="block text-xs text-[var(--ink-muted)]">
                  Every edit is kept — restore any previous state
                </span>
              </span>
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl border border-[var(--status-critical-soft)] bg-[var(--status-critical-soft)]/40 p-3 text-start transition-colors hover:bg-[var(--status-critical-soft)]"
            >
              <Trash2 size={17} className="text-[var(--status-critical)]" aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium text-[#a32e2e]">Delete my account & data</span>
                <span className="block text-xs text-[var(--ink-muted)]">
                  Irreversible after the 30-day grace period, as required by data-protection law
                </span>
              </span>
            </button>
          </Card>
        </section>
      </div>
    </div>
  );
}
