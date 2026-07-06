import { describe, expect, it } from "vitest";
import { ageFromDob, computeBmi } from "@/lib/health/bmi";
import {
  activityScore,
  bandScore,
  computeHealthScore,
  estimateBiologicalAge,
  heartScore,
  sleepScore,
} from "@/lib/health/score";

describe("computeBmi", () => {
  it("computes BMI with WHO categories", () => {
    expect(computeBmi(176, 76.8)).toEqual({ value: 24.8, category: "healthy" });
    expect(computeBmi(170, 50).category).toBe("underweight");
    expect(computeBmi(170, 80).category).toBe("overweight");
    expect(computeBmi(170, 90).category).toBe("obese");
  });

  it("rejects non-positive inputs", () => {
    expect(() => computeBmi(0, 70)).toThrow(RangeError);
    expect(() => computeBmi(170, -1)).toThrow(RangeError);
  });
});

describe("ageFromDob", () => {
  it("handles pre- and post-birthday dates", () => {
    expect(ageFromDob("1991-03-14", new Date("2026-07-05"))).toBe(35);
    expect(ageFromDob("1991-03-14", new Date("2026-03-13"))).toBe(34);
    expect(ageFromDob("1991-03-14", new Date("2026-03-14"))).toBe(35);
  });
});

describe("bandScore", () => {
  it("is 100 inside the ideal band", () => {
    expect(bandScore(8, 4, 7, 9, 12)).toBe(100);
  });
  it("degrades linearly and clamps at the floor/ceiling", () => {
    expect(bandScore(5.5, 4, 7, 9, 12)).toBeCloseTo(50);
    expect(bandScore(3, 4, 7, 9, 12)).toBe(0);
    expect(bandScore(13, 4, 7, 9, 12)).toBe(0);
  });
});

describe("sub-scores", () => {
  it("scores ideal sleep at 100", () => {
    expect(sleepScore(7.5)).toBe(100);
    expect(sleepScore(5)).toBeLessThan(50);
  });
  it("caps activity at 100 and never punishes extra steps", () => {
    expect(activityScore(8000)).toBe(100);
    expect(activityScore(20000)).toBe(100);
    expect(activityScore(4000)).toBe(50);
  });
  it("rewards a low resting heart rate", () => {
    expect(heartScore(60)).toBe(100);
    expect(heartScore(90)).toBeLessThan(50);
  });
});

describe("computeHealthScore", () => {
  const ideal = {
    avgSleepHours: 8,
    avgSteps: 9000,
    avgRestingHr: 60,
    avgStress: 0,
    adherencePct: 100,
  };

  it("gives a perfect profile 100 with positive factors", () => {
    const score = computeHealthScore(ideal);
    expect(score.overall).toBe(100);
    expect(score.factors.length).toBeGreaterThan(0);
  });

  it("weights sub-scores into the overall blend", () => {
    const score = computeHealthScore({ ...ideal, avgSteps: 0 });
    expect(score.activity).toBe(0);
    expect(score.overall).toBe(75); // activity carries 25%
  });

  it("explains poor adherence in the factors", () => {
    const score = computeHealthScore({ ...ideal, adherencePct: 50 });
    expect(score.factors.join(" ")).toMatch(/missed/i);
  });
});

describe("estimateBiologicalAge", () => {
  it("shifts around chronological age by score distance from 75", () => {
    expect(estimateBiologicalAge(35, 75)).toBe(35);
    expect(estimateBiologicalAge(35, 100)).toBe(29);
    expect(estimateBiologicalAge(35, 50)).toBe(41);
  });
});
