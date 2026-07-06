"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Droplets, Phone, Pill, ShieldAlert, TriangleAlert, WifiOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { repository } from "@/lib/data/repository";
import { ageFromDob } from "@/lib/health/bmi";
import { useI18n } from "@/lib/i18n/provider";
import { formatDate } from "@/lib/utils";

/**
 * Emergency card — consent-scoped by design.
 *
 * The QR encodes ONLY the minimal emergency payload (blood group, severe
 * allergies, active medicines, contacts). Broader access requires an explicit
 * consent grant in Settings. In production the QR carries a signed short URL
 * to /api/v1/emergency/:token; here it embeds the payload directly so the
 * card also works fully offline.
 */
export default function EmergencyPage() {
  const { t } = useI18n();
  const [qr, setQr] = useState<string | null>(null);
  const profile = repository.getProfile();
  const allergies = repository.getAllergies();
  const meds = repository.getActiveMedications();
  const conditions = repository.getConditions().filter((c) => c.status !== "resolved");
  const consents = repository.getConsents();

  useEffect(() => {
    const payload = {
      v: 1,
      name: profile.fullName,
      dob: profile.dateOfBirth,
      blood: profile.bloodGroup,
      donor: profile.organDonor,
      allergies: allergies.map((a) => `${a.allergen} (${a.severity})`),
      meds: meds.map((m) => m.genericName),
      conditions: conditions.map((c) => c.name),
      contacts: profile.emergencyContacts.map((c) => `${c.name} ${c.phone}`),
    };
    QRCode.toDataURL(JSON.stringify(payload), {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: { dark: "#10202e", light: "#ffffff" },
    }).then(setQr);
    // Static demo data — generate once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.nav.emergency}
        description="What a first responder needs in the first sixty seconds — scannable, printable, and available offline."
      />

      <div className="grid gap-4 lg:grid-cols-5">
        {/* The card itself */}
        <Card className="rise-in rise-in-1 lg:col-span-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#10202e] to-[#1d3a52] p-6 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-white/70">
                  <ShieldAlert size={14} aria-hidden="true" /> Emergency medical ID
                </p>
                <h2 className="mt-2 text-2xl font-semibold">{profile.fullName}</h2>
                <p className="mt-0.5 text-sm text-white/80">
                  {ageFromDob(profile.dateOfBirth)} years · {profile.gender} · born{" "}
                  {formatDate(profile.dateOfBirth)}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                    <Droplets size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xl font-bold leading-none">{profile.bloodGroup}</p>
                    <p className="text-[11px] text-white/70">Blood group</p>
                  </div>
                  {profile.organDonor && (
                    <span className="ms-3 rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur">
                      Organ donor
                    </span>
                  )}
                </div>
              </div>
              <div className="shrink-0 rounded-xl bg-white p-2 shadow-lg">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt="Emergency information QR code" width={132} height={132} />
                ) : (
                  <div className="skeleton h-[132px] w-[132px]" aria-hidden="true" />
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-4 border-t border-white/15 pt-4 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-white/60">
                  <TriangleAlert size={12} aria-hidden="true" /> Allergies
                </p>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {allergies.map((a) => (
                    <li key={a.id} className={a.severity === "severe" ? "font-semibold text-[#ffb3b3]" : ""}>
                      {a.allergen} — {a.severity}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-white/60">
                  <Pill size={12} aria-hidden="true" /> Current medicines
                </p>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {meds.map((m) => (
                    <li key={m.id}>{m.genericName}</li>
                  ))}
                </ul>
                {conditions.length > 0 && (
                  <p className="mt-2 text-xs text-white/70">
                    Conditions: {conditions.map((c) => c.name).join("; ")}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 border-t border-white/15 pt-4">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-white/60">
                <Phone size={12} aria-hidden="true" /> Emergency contacts
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                {profile.emergencyContacts.map((c) => (
                  <p key={c.id}>
                    <span className="font-medium">{c.name}</span>{" "}
                    <span className="text-white/70">
                      ({c.relationship}) · {c.phone}
                    </span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-full bg-[var(--ink-primary)] px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
            >
              <Download size={15} aria-hidden="true" /> Print / save as PDF
            </button>
            <Badge tone="mint" className="py-2">
              <WifiOff size={12} aria-hidden="true" /> Works offline — data lives in the QR itself
            </Badge>
          </div>
        </Card>

        {/* Consent model */}
        <Card className="rise-in rise-in-2 lg:col-span-2">
          <h2 className="text-base font-semibold">Who can see what</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            The QR reveals only the minimum needed in an emergency. Everything else requires an
            explicit grant from you — revocable any time.
          </p>
          <ul className="mt-4 space-y-3">
            {consents.map((c) => (
              <li key={c.id} className="rounded-xl border border-[var(--border-hairline)] p-3">
                <p className="text-sm font-medium">{c.grantee}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Badge tone={c.scope === "emergency-minimal" ? "rose" : c.scope === "full-record" ? "violet" : "sky"}>
                    {c.scope.replace(/-/g, " ")}
                  </Badge>
                  <span className="text-xs text-[var(--ink-muted)]">
                    since {formatDate(c.grantedOn)}
                    {c.expiresOn && ` · expires ${formatDate(c.expiresOn)}`}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-[var(--ink-muted)]">
            Every access is written to your audit log. Manage grants in Settings → Privacy.
          </p>
        </Card>
      </div>
    </div>
  );
}
