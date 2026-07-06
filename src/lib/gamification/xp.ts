/**
 * XP / level curve.
 *
 * Levels follow a gently super-linear curve so early levels feel fast
 * (habit formation) and later levels reward consistency without grind:
 * total XP required to REACH level n = 50 * (n-1) * n  (level 1 = 0 XP).
 */

export function xpToReachLevel(level: number): number {
  if (level < 1) throw new RangeError("levels start at 1");
  return 50 * (level - 1) * level;
}

export function levelForXp(xp: number): number {
  if (xp < 0) throw new RangeError("xp cannot be negative");
  let level = 1;
  while (xpToReachLevel(level + 1) <= xp) level += 1;
  return level;
}

export interface LevelProgress {
  level: number;
  intoLevel: number; // xp earned within the current level
  neededForNext: number; // total xp span of the current level
  pct: number; // 0–100 progress to next level
}

export function levelProgress(xp: number): LevelProgress {
  const level = levelForXp(xp);
  const base = xpToReachLevel(level);
  const next = xpToReachLevel(level + 1);
  const intoLevel = xp - base;
  const neededForNext = next - base;
  return { level, intoLevel, neededForNext, pct: Math.round((intoLevel / neededForNext) * 100) };
}

/** Streak multiplier: +5% XP per 7 consecutive days, capped at +50%. */
export function streakMultiplier(streakDays: number): number {
  const bonus = Math.min(Math.floor(streakDays / 7) * 0.05, 0.5);
  return 1 + bonus;
}

export function awardXp(baseXp: number, streakDays: number): number {
  return Math.round(baseXp * streakMultiplier(streakDays));
}
