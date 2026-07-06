import type { VitalMetric, VitalSample } from "@/lib/types";
import { isoDaysAgo } from "@/lib/utils";

/**
 * Deterministic 90-day vitals series for the demo persona.
 *
 * Values come from a seeded PRNG keyed by (metric, day-index), so server and
 * client render identical data (no hydration drift) and charts stay stable
 * between reloads. Trends are intentionally story-shaped: steps improving,
 * resting HR drifting down, weight easing down — the dashboard has something
 * true to celebrate. Replaced wholesale by wearable sync in Milestone 3.
 */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashMetric(metric: string): number {
  let h = 2166136261;
  for (let i = 0; i < metric.length; i++) {
    h ^= metric.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface SeriesSpec {
  base: number;
  jitter: number;
  /** linear drift applied across the window (positive = improving upward) */
  drift: number;
  /** weekend multiplier for lifestyle metrics */
  weekendFactor?: number;
  round: (v: number) => number;
  everyNDays?: number; // sparse metrics like BP / glucose
}

const SPECS: Record<VitalMetric, SeriesSpec> = {
  steps: { base: 7600, jitter: 2400, drift: 1400, weekendFactor: 1.18, round: (v) => Math.round(v / 10) * 10 },
  sleepHours: { base: 7.1, jitter: 1.0, drift: 0.3, round: (v) => Math.round(v * 10) / 10 },
  restingHr: { base: 64, jitter: 3, drift: -3.5, round: Math.round },
  hrv: { base: 58, jitter: 12, drift: 6, round: Math.round },
  spo2: { base: 97.5, jitter: 1.2, drift: 0, round: (v) => Math.round(v * 10) / 10 },
  weightKg: { base: 78.3, jitter: 0.4, drift: -1.5, round: (v) => Math.round(v * 10) / 10 },
  systolicBp: { base: 128, jitter: 6, drift: -6, round: Math.round, everyNDays: 7 },
  diastolicBp: { base: 84, jitter: 4, drift: -4, round: Math.round, everyNDays: 7 },
  glucoseFasting: { base: 96, jitter: 7, drift: -2, round: Math.round, everyNDays: 14 },
  stressScore: { base: 42, jitter: 16, drift: -8, round: Math.round },
  activeCalories: { base: 480, jitter: 160, drift: 60, round: Math.round },
};

export const VITALS_WINDOW_DAYS = 90;

export function generateVitals(windowDays = VITALS_WINDOW_DAYS): VitalSample[] {
  const samples: VitalSample[] = [];
  for (const [metric, spec] of Object.entries(SPECS) as [VitalMetric, SeriesSpec][]) {
    const rand = mulberry32(hashMetric(metric));
    for (let i = windowDays - 1; i >= 0; i--) {
      // Advance the PRNG every day so sparse metrics stay deterministic.
      const noise = (rand() - 0.5) * 2 * spec.jitter;
      if (spec.everyNDays && i % spec.everyNDays !== 0) continue;
      const date = isoDaysAgo(i);
      const progress = (windowDays - 1 - i) / (windowDays - 1);
      const isWeekend = [0, 6].includes(new Date(date).getDay());
      const weekend = isWeekend && spec.weekendFactor ? spec.weekendFactor : 1;
      const value = spec.round((spec.base + spec.drift * progress + noise) * weekend);
      samples.push({ date, metric, value, source: "device", device: "Garmin Venu 3" });
    }
  }
  return samples.sort((a, b) => a.date.localeCompare(b.date));
}
