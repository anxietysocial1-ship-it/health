"use client";

import { useState } from "react";
import type { DayAdherence } from "@/lib/health/adherence";
import { formatDate } from "@/lib/utils";

interface AdherenceHeatmapProps {
  days: DayAdherence[];
}

/** Sequential single-hue scale (magnitude job): light → dark teal. */
function cellColor(pct: number): string {
  if (pct < 0) return "var(--surface-inset)"; // nothing scheduled
  if (pct >= 100) return "#0f9b8e";
  if (pct >= 75) return "#5cc2b8";
  if (pct >= 50) return "#a3ddd7";
  return "#e5b3b3"; // missed most doses — muted, never alarming red
}

/**
 * 28-day medicine adherence grid (4 rows × 7 days) with per-cell hover
 * tooltip. Values are also exposed to screen readers via aria-labels.
 */
export function AdherenceHeatmap({ days }: AdherenceHeatmapProps) {
  const [hover, setHover] = useState<DayAdherence | null>(null);
  const recent = days.slice(-28);

  return (
    <div className="max-w-xs">
      <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="Medicine adherence, last 28 days">
        {recent.map((day) => (
          <button
            key={day.date}
            type="button"
            onMouseEnter={() => setHover(day)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(day)}
            onBlur={() => setHover(null)}
            aria-label={`${formatDate(day.date)}: ${day.pct < 0 ? "no doses scheduled" : `${day.pct}% of doses taken`}`}
            className="aspect-square rounded-md transition-transform duration-150 hover:scale-110"
            style={{ backgroundColor: cellColor(day.pct) }}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-[var(--ink-muted)]">
        <span aria-live="polite">
          {hover
            ? `${formatDate(hover.date)} — ${hover.pct < 0 ? "no doses" : `${hover.pct}% taken`}`
            : "Hover a day for detail"}
        </span>
        <span className="flex items-center gap-1">
          Less
          {["#e5b3b3", "#a3ddd7", "#5cc2b8", "#0f9b8e"].map((c) => (
            <span key={c} className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: c }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
