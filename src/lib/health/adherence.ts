import type { DoseLog } from "@/lib/types";

export interface AdherenceSummary {
  scheduled: number;
  taken: number;
  missed: number;
  skipped: number;
  /** taken / (scheduled - skipped), as 0–100. Skips are intentional, not failures. */
  pct: number;
}

export function summarizeAdherence(logs: DoseLog[]): AdherenceSummary {
  const taken = logs.filter((l) => l.status === "taken").length;
  const missed = logs.filter((l) => l.status === "missed").length;
  const skipped = logs.filter((l) => l.status === "skipped").length;
  const scheduled = logs.length;
  const denominator = scheduled - skipped;
  const pct = denominator === 0 ? 100 : Math.round((taken / denominator) * 100);
  return { scheduled, taken, missed, skipped, pct };
}

export interface DayAdherence {
  date: string;
  pct: number; // -1 when nothing was scheduled that day
}

/** Per-day adherence for heatmap rendering, ordered by date ascending. */
export function adherenceByDay(logs: DoseLog[]): DayAdherence[] {
  const byDate = new Map<string, DoseLog[]>();
  for (const log of logs) {
    const bucket = byDate.get(log.date) ?? [];
    bucket.push(log);
    byDate.set(log.date, bucket);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dayLogs]) => {
      const { scheduled, taken, skipped } = summarizeAdherence(dayLogs);
      const denominator = scheduled - skipped;
      return { date, pct: denominator === 0 ? -1 : Math.round((taken / denominator) * 100) };
    });
}
