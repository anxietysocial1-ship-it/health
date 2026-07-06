"use client";

import { useState } from "react";
import {
  FileImage,
  FileText,
  FlaskConical,
  Info,
  ScanText,
  Sparkles,
  Upload,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import { repository } from "@/lib/data/repository";
import { useI18n } from "@/lib/i18n/provider";
import { cn, formatDate } from "@/lib/utils";
import type { DocumentCategory, ResultFlag } from "@/lib/types";

const CATEGORY_META: Record<DocumentCategory, { label: string; tone: BadgeTone }> = {
  prescription: { label: "Prescription", tone: "sky" },
  "lab-report": { label: "Lab report", tone: "teal" },
  imaging: { label: "Imaging", tone: "violet" },
  "discharge-summary": { label: "Discharge summary", tone: "rose" },
  insurance: { label: "Insurance", tone: "amber" },
  bill: { label: "Bill", tone: "neutral" },
  "vaccination-certificate": { label: "Vaccination", tone: "mint" },
  other: { label: "Other", tone: "neutral" },
};

const FLAG_META: Record<ResultFlag, { tone: BadgeTone; label: string }> = {
  low: { tone: "amber", label: "Low" },
  normal: { tone: "mint", label: "Normal" },
  high: { tone: "amber", label: "High" },
  critical: { tone: "critical", label: "Critical" },
};

export default function RecordsPage() {
  const { t } = useI18n();
  const [category, setCategory] = useState<DocumentCategory | "all">("all");
  const [openDoc, setOpenDoc] = useState<string | null>(null);
  const documents = repository.getDocuments();
  const labReports = repository.getLabReports();
  const filtered = documents.filter((d) => category === "all" || d.category === category);
  const usedCategories = [...new Set(documents.map((d) => d.category))];

  return (
    <div className="space-y-8">
      <PageHeader
        title={t.nav.records}
        description="Every report, prescription and document — auto-classified, OCR-extracted and summarised in plain language."
      >
        <button
          type="button"
          className="flex items-center gap-2 rounded-full bg-[var(--ink-primary)] px-4 py-2.5 text-sm font-medium text-white shadow-md transition-transform hover:scale-[1.02]"
        >
          <Upload size={15} aria-hidden="true" /> Upload document
        </button>
      </PageHeader>

      {/* Category filter */}
      <div className="rise-in flex flex-wrap gap-2" role="group" aria-label="Filter documents">
        <button
          type="button"
          aria-pressed={category === "all"}
          onClick={() => setCategory("all")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
            category === "all"
              ? "border-transparent bg-[var(--ink-primary)] text-white"
              : "border-[var(--border-hairline)] bg-white/70 text-[var(--ink-secondary)]",
          )}
        >
          All ({documents.length})
        </button>
        {usedCategories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              category === c
                ? "border-transparent bg-[var(--ink-primary)] text-white"
                : "border-[var(--border-hairline)] bg-white/70 text-[var(--ink-secondary)]",
            )}
          >
            {CATEGORY_META[c].label}
          </button>
        ))}
      </div>

      {/* Documents */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((d, i) => {
          const meta = CATEGORY_META[d.category];
          const expanded = openDoc === d.id;
          return (
            <Card key={d.id} className={`rise-in rise-in-${Math.min(i + 1, 4)}`}>
              <button
                type="button"
                onClick={() => setOpenDoc(expanded ? null : d.id)}
                aria-expanded={expanded}
                className="w-full text-start"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-inset)]">
                    {d.fileType === "pdf" ? (
                      <FileText size={19} className="text-[var(--brand-sky)]" aria-hidden="true" />
                    ) : (
                      <FileImage size={19} className="text-[var(--brand-violet)]" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold leading-snug">{d.title}</h3>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {d.issuer} · {formatDate(d.issuedOn)} · {(d.sizeKb / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </div>
              </button>

              <div className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--brand-sky-soft)]/50 p-3">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-[var(--brand-sky)]" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{d.aiSummary}</p>
              </div>

              {expanded && d.ocrExtract && (
                <div className="mt-3 rounded-xl border border-[var(--border-hairline)] p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
                    <ScanText size={13} aria-hidden="true" /> OCR-extracted details
                  </p>
                  <dl className="space-y-1.5 text-xs">
                    {d.ocrExtract.doctorName && (
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-[var(--ink-muted)]">Doctor</dt>
                        <dd>{d.ocrExtract.doctorName}</dd>
                      </div>
                    )}
                    {d.ocrExtract.diagnosis && (
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-[var(--ink-muted)]">Diagnosis</dt>
                        <dd>{d.ocrExtract.diagnosis}</dd>
                      </div>
                    )}
                    {d.ocrExtract.medicines && (
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-[var(--ink-muted)]">Medicines</dt>
                        <dd>{d.ocrExtract.medicines.join("; ")}</dd>
                      </div>
                    )}
                    {d.ocrExtract.advice && (
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-[var(--ink-muted)]">Advice</dt>
                        <dd>{d.ocrExtract.advice}</dd>
                      </div>
                    )}
                    {d.ocrExtract.testsOrdered && (
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-[var(--ink-muted)]">Tests</dt>
                        <dd>{d.ocrExtract.testsOrdered.join(", ")}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {d.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-[var(--surface-inset)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]">
                    #{tag}
                  </span>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Latest lab panel as structured data */}
      <section aria-labelledby="lab-results">
        <SectionHeader
          title="Latest lab panel"
          description={`${labReports[0].panel} · ${labReports[0].lab} · ${formatDate(labReports[0].collectedOn)}`}
        />
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-start text-xs text-[var(--ink-muted)]">
                <th scope="col" className="pb-2 pe-4 text-start font-medium">Analyte</th>
                <th scope="col" className="pb-2 pe-4 text-end font-medium">Result</th>
                <th scope="col" className="pb-2 pe-4 text-start font-medium">Unit</th>
                <th scope="col" className="pb-2 pe-4 text-start font-medium">Reference</th>
                <th scope="col" className="pb-2 text-start font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {labReports[0].results.map((r) => (
                <tr key={r.analyte} className="border-b border-[var(--border-hairline)] last:border-0">
                  <td className="py-2.5 pe-4 font-medium">{r.analyte}</td>
                  <td className="tnum py-2.5 pe-4 text-end font-semibold">{r.value}</td>
                  <td className="py-2.5 pe-4 text-[var(--ink-muted)]">{r.unit}</td>
                  <td className="tnum py-2.5 pe-4 text-[var(--ink-muted)]">
                    {r.referenceLow}–{r.referenceHigh}
                  </td>
                  <td className="py-2.5">
                    <Badge tone={FLAG_META[r.flag].tone}>{FLAG_META[r.flag].label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-[var(--ink-muted)]">
          <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
          Flags follow the lab&apos;s own reference ranges. Two mildly high lipid values are worth a
          conversation at your next visit — they are not an emergency. {t.common.aiDisclaimer}
        </p>
      </section>

      <section aria-labelledby="pipeline">
        <SectionHeader
          title="What happens when you upload"
          description="The document pipeline — automatic, searchable, never lossy."
        />
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { icon: Upload, title: "Original stored", body: "Encrypted at rest; the source file is never modified." },
            { icon: ScanText, title: "OCR + extraction", body: "Doctor, diagnosis, medicines, advice and tests parsed out." },
            { icon: FlaskConical, title: "Auto-classified", body: "Filed as prescription, lab report, imaging or bill." },
            { icon: Sparkles, title: "Plain summary", body: "A jargon-free explanation you can actually use." },
          ].map((s, i) => (
            <Card key={s.title} className={`rise-in rise-in-${i + 1}`}>
              <s.icon size={18} className="text-[var(--brand-teal)]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">{s.title}</p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">{s.body}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
