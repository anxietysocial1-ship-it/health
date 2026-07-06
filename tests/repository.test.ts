import { describe, expect, it } from "vitest";
import { repository } from "@/lib/data/repository";
import { generateVitals } from "@/lib/data/vitals";

describe("repository", () => {
  it("splits medications into active and past", () => {
    const active = repository.getActiveMedications();
    const past = repository.getPastMedications();
    expect(active.every((m) => !m.endedOn)).toBe(true);
    expect(past.every((m) => !!m.endedOn)).toBe(true);
    expect(active.length + past.length).toBe(repository.getMedications().length);
  });

  it("produces a bounded, explainable health score", () => {
    const score = repository.getHealthScore();
    for (const key of ["overall", "sleep", "activity", "heart", "adherence", "stress"] as const) {
      expect(score[key]).toBeGreaterThanOrEqual(0);
      expect(score[key]).toBeLessThanOrEqual(100);
    }
    expect(score.factors.length).toBeGreaterThan(0);
  });

  it("labels biological age relative to chronological age", () => {
    const { chronological, biological } = repository.getBiologicalAge();
    expect(Math.abs(biological - chronological)).toBeLessThanOrEqual(6);
  });

  it("searches across documents, medicines and conditions", () => {
    const rx = repository.search("telmisartan");
    expect(rx.medications.length).toBeGreaterThan(0);
    expect(rx.documents.length).toBeGreaterThan(0);

    const xray = repository.search("x-ray");
    expect(xray.documents.some((d) => d.title.includes("X-ray"))).toBe(true);

    expect(repository.search("")).toEqual({ documents: [], medications: [], conditions: [], events: [] });
  });

  it("filters vitals by metric and window", () => {
    const steps = repository.getVitals("steps", 14);
    expect(steps).toHaveLength(14);
    expect(steps.every((s) => s.metric === "steps")).toBe(true);
  });
});

describe("generateVitals", () => {
  it("is deterministic (no server/client hydration drift)", () => {
    expect(generateVitals(30)).toEqual(generateVitals(30));
  });

  it("emits sparse metrics on their cadence only", () => {
    const bp = generateVitals(28).filter((s) => s.metric === "systolicBp");
    expect(bp.length).toBe(4); // every 7 days over 28 days
  });

  it("keeps values in physiologically plausible ranges", () => {
    const all = generateVitals(90);
    const of = (m: string) => all.filter((s) => s.metric === m).map((s) => s.value);
    expect(Math.min(...of("sleepHours"))).toBeGreaterThan(3);
    expect(Math.max(...of("sleepHours"))).toBeLessThan(12);
    expect(Math.min(...of("spo2"))).toBeGreaterThan(90);
    expect(Math.max(...of("restingHr"))).toBeLessThan(100);
  });
});
