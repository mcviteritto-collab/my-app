import type { Body, Profile, Tracking } from '@/data/types';
import { addDays, dayKey } from '@/lib/dates';

/** 1 US fluid ounce in mL. */
export const ML_PER_OZ = 29.5735;

/** One tap of the water button: an 8 oz glass, or 250 mL in metric. */
export function glassMl(unit: Tracking['unit']) {
  return unit === 'oz' ? Math.round(8 * ML_PER_OZ) : 250;
}

/**
 * Daily water to drink, from the National Academies' Dietary Reference Intakes for Water (2004):
 * about 2.7 L a day in total for women and 3.7 L for men, with about 80% of it from drinks
 * and the rest from food. So the drink goal is about 2.2 L (women) or 3.0 L (men).
 * With no body details yet, the lower amount is used.
 */
export function defaultWaterGoalMl(body: Body | null) {
  return body?.sex === 'male' ? 3000 : 2200;
}

/**
 * Daily step goal. A 2022 meta-analysis of 15 cohorts (Paluch and others, Lancet Public Health)
 * found the drop in risk of death leveled off at about 6,000–8,000 steps a day for adults 60
 * and over, and 8,000–10,000 for younger adults, so 8,000 is the starting goal.
 */
export const DEFAULT_STEP_GOAL = 8000;
export const STEP_GOALS = [6000, 8000, 10000, 12000] as const;

export function defaultTracking(body: Body | null): Tracking {
  return {
    water: true,
    steps: true,
    macros: true,
    waterGoalMl: defaultWaterGoalMl(body),
    stepGoal: DEFAULT_STEP_GOAL,
    unit: 'oz',
  };
}

/** Days of water history kept on the phone. */
const KEEP_DAYS = 90;

/** Adds (or with a negative amount, takes off) water for one day, never below 0, dropping old days. */
export function addToWaterLog(log: Record<string, number>, day: string, ml: number, now = new Date()) {
  const oldest = dayKey(addDays(now, -KEEP_DAYS));
  const next: Record<string, number> = {};
  for (const [d, v] of Object.entries(log)) if (d >= oldest) next[d] = v;
  next[day] = Math.max(0, Math.round((next[day] ?? 0) + ml));
  if (next[day] === 0) delete next[day];
  return next;
}

export function waterOn(profile: Pick<Profile, 'waterLog'>, date: Date) {
  return profile.waterLog[dayKey(date)] ?? 0;
}

/**
 * Days in a row the water goal was met. Today counts once it's met; until then the streak
 * runs up to yesterday, so it doesn't drop to 0 every morning.
 */
export function waterStreak(profile: Pick<Profile, 'waterLog'>, goalMl: number, now = new Date()) {
  if (goalMl <= 0) return 0;
  let day = waterOn(profile, now) >= goalMl ? now : addDays(now, -1);
  let n = 0;
  while (waterOn(profile, day) >= goalMl && n < KEEP_DAYS) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** "64 oz" or "1.9 L" / "750 mL". */
export function formatWater(ml: number, unit: Tracking['unit']) {
  if (unit === 'oz') return `${Math.round(ml / ML_PER_OZ)} oz`;
  return ml >= 1000 ? `${(Math.round(ml / 100) / 10).toFixed(1)} L` : `${Math.round(ml)} mL`;
}

/** Meters to "2.2 mi" (or "3.5 km" in metric). */
export function formatDistance(meters: number, unit: Tracking['unit']) {
  return unit === 'oz' ? `${(meters / 1609.344).toFixed(1)} mi` : `${(meters / 1000).toFixed(1)} km`;
}
