import type { ScoreBreakdown, VitalSample } from "@/lib/types";

/**
 * Explainable health-score engine.
 *
 * Each sub-score maps a recent metric average onto 0–100 through a piecewise
 * band (ideal → 100, degrading linearly outside it). The overall score is a
 * weighted blend. Pure and deterministic so it can be unit-tested and its
 * "why" factors shown to the user — no black boxes.
 */

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));

/** Linear score: 100 inside [idealLo, idealHi], falling to 0 at [floor, ceil]. */
export function bandScore(
  value: number,
  floor: number,
  idealLo: number,
  idealHi: number,
  ceil: number,
): number {
  if (value >= idealLo && value <= idealHi) return 100;
  if (value < idealLo) return clamp(((value - floor) / (idealLo - floor)) * 100);
  return clamp(((ceil - value) / (ceil - idealHi)) * 100);
}

export function sleepScore(avgHours: number): number {
  return Math.round(bandScore(avgHours, 4, 7, 9, 12));
}

export function activityScore(avgSteps: number): number {
  // 8k+ steps is a full score; nothing degrades above the ideal.
  return Math.round(clamp((avgSteps / 8000) * 100));
}

export function heartScore(avgRestingHr: number): number {
  return Math.round(bandScore(avgRestingHr, 40, 55, 68, 100));
}

export function stressScore(avgDeviceStress: number): number {
  // Device stress is 0–100 where lower is better.
  return Math.round(clamp(100 - avgDeviceStress));
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function recentAverage(
  samples: VitalSample[],
  metric: VitalSample["metric"],
  days = 7,
): number {
  const of = samples.filter((s) => s.metric === metric);
  const recent = of.slice(-days).map((s) => s.value);
  return average(recent);
}

export interface ScoreInputs {
  avgSleepHours: number;
  avgSteps: number;
  avgRestingHr: number;
  avgStress: number;
  adherencePct: number; // 0–100 from adherence.ts
}

const WEIGHTS = { sleep: 0.25, activity: 0.25, heart: 0.2, adherence: 0.15, stress: 0.15 };

export function computeHealthScore(inputs: ScoreInputs): ScoreBreakdown {
  const sleep = sleepScore(inputs.avgSleepHours);
  const activity = activityScore(inputs.avgSteps);
  const heart = heartScore(inputs.avgRestingHr);
  const adherence = Math.round(clamp(inputs.adherencePct));
  const stress = stressScore(inputs.avgStress);

  const overall = Math.round(
    sleep * WEIGHTS.sleep +
      activity * WEIGHTS.activity +
      heart * WEIGHTS.heart +
      adherence * WEIGHTS.adherence +
      stress * WEIGHTS.stress,
  );

  const factors: string[] = [];
  if (sleep >= 85) factors.push("Sleep is in the ideal 7–9 hour range");
  else factors.push("Sleep is outside the ideal 7–9 hour range");
  if (activity >= 85) factors.push("Daily movement is at or above the 8,000-step goal");
  else factors.push("Daily steps are below the 8,000-step goal");
  if (heart >= 85) factors.push("Resting heart rate is in a healthy band");
  if (adherence >= 90) factors.push("Medicine adherence is excellent");
  else if (adherence < 70) factors.push("Several medicine doses were missed this week");
  if (stress < 60) factors.push("Stress has been elevated lately");

  return { overall, sleep, activity, heart, adherence, stress, factors };
}

/**
 * Biological-age estimate. Clearly an ESTIMATE for motivation, not a medical
 * measurement — the UI must always label it as such.
 */
export function estimateBiologicalAge(chronologicalAge: number, overallScore: number): number {
  // ±6 years around chronological age, scaled by distance from a score of 75.
  const shift = ((75 - overallScore) / 25) * 6;
  return Math.round((chronologicalAge + shift) * 10) / 10;
}
