import { describe, expect, it } from "vitest";
import { adherenceByDay, summarizeAdherence } from "@/lib/health/adherence";
import type { DoseLog } from "@/lib/types";

const log = (date: string, status: DoseLog["status"], slot: DoseLog["slot"] = "morning"): DoseLog => ({
  id: `${date}-${slot}-${status}`,
  medicationId: "med_x",
  date,
  slot,
  status,
});

describe("summarizeAdherence", () => {
  it("computes taken over scheduled-minus-skipped", () => {
    const logs = [
      log("2026-07-01", "taken"),
      log("2026-07-01", "taken", "night"),
      log("2026-07-02", "missed"),
      log("2026-07-02", "skipped", "night"),
    ];
    const s = summarizeAdherence(logs);
    expect(s).toEqual({ scheduled: 4, taken: 2, missed: 1, skipped: 1, pct: 67 });
  });

  it("treats an empty schedule as fully adherent", () => {
    expect(summarizeAdherence([]).pct).toBe(100);
  });

  it("does not penalise intentional skips", () => {
    const logs = [log("2026-07-01", "taken"), log("2026-07-02", "skipped")];
    expect(summarizeAdherence(logs).pct).toBe(100);
  });
});

describe("adherenceByDay", () => {
  it("buckets by date in ascending order", () => {
    const logs = [
      log("2026-07-02", "missed"),
      log("2026-07-01", "taken"),
      log("2026-07-01", "taken", "night"),
    ];
    expect(adherenceByDay(logs)).toEqual([
      { date: "2026-07-01", pct: 100 },
      { date: "2026-07-02", pct: 0 },
    ]);
  });

  it("marks skip-only days as unscheduled (-1)", () => {
    expect(adherenceByDay([log("2026-07-01", "skipped")])).toEqual([{ date: "2026-07-01", pct: -1 }]);
  });
});
