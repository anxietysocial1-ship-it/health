import { describe, expect, it } from "vitest";
import {
  awardXp,
  levelForXp,
  levelProgress,
  streakMultiplier,
  xpToReachLevel,
} from "@/lib/gamification/xp";

describe("xp curve", () => {
  it("starts level 1 at 0 XP and grows super-linearly", () => {
    expect(xpToReachLevel(1)).toBe(0);
    expect(xpToReachLevel(2)).toBe(100);
    expect(xpToReachLevel(3)).toBe(300);
    expect(xpToReachLevel(10)).toBe(4500);
  });

  it("maps XP back to the right level, including boundaries", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(4380)).toBe(9);
  });

  it("rejects invalid inputs", () => {
    expect(() => xpToReachLevel(0)).toThrow(RangeError);
    expect(() => levelForXp(-1)).toThrow(RangeError);
  });
});

describe("levelProgress", () => {
  it("reports progress within the current level", () => {
    const p = levelProgress(150);
    expect(p).toEqual({ level: 2, intoLevel: 50, neededForNext: 200, pct: 25 });
  });
});

describe("streak bonus", () => {
  it("adds 5% per full week, capped at +50%", () => {
    expect(streakMultiplier(0)).toBe(1);
    expect(streakMultiplier(6)).toBe(1);
    expect(streakMultiplier(7)).toBe(1.05);
    expect(streakMultiplier(47)).toBeCloseTo(1.3);
    expect(streakMultiplier(365)).toBe(1.5);
  });

  it("applies the multiplier to awards", () => {
    expect(awardXp(100, 47)).toBe(130);
  });
});
