import type { Body, Profile } from '@/data/types';
import { bulkOn, latestWeight } from '@/lib/bulk';

/**
 * Daily calorie and macro targets. Every number here comes from a published source, listed in
 * src/data/nutrition-sources.ts and shown in the app on the "About our nutrition" screen:
 *
 * - Calories: Estimated Energy Requirement equations for adults 19+, National Academies,
 *   Dietary Reference Intakes for Energy (2023), Table 5-5.
 * - Losing weight: a 500 calorie a day deficit, never below 1,200 (women) or 1,500 (men),
 *   from the 2013 AHA/ACC/TOS Guideline for the Management of Overweight and Obesity in Adults.
 * - Bulking: a 10% surplus, the low end of the 10–20% in Iraki et al., Sports 2019.
 * - Protein: 1.6 g per kg for losing fat or building muscle (inside ISSN's 1.4–2.0 g/kg and the
 *   2025–2030 Dietary Guidelines' 1.2–1.6 g/kg); 1.2 g/kg otherwise.
 * - Fat 30% of calories and protein at most 35% (inside the Acceptable Macronutrient
 *   Distribution Ranges, IOM 2005); carbs make up the rest, at least the 130 g RDA.
 */

export type Activity = Body['activity'];

export const ACTIVITY_LEVELS: { id: Activity; label: string; detail: string }[] = [
  { id: 'inactive', label: 'Mostly sitting', detail: 'Desk job and little exercise.' },
  { id: 'low', label: 'A little active', detail: 'On your feet some, or about 30 min of walking a day.' },
  { id: 'active', label: 'Active', detail: 'About an hour of moderate exercise most days.' },
  { id: 'very', label: 'Very active', detail: 'Hard training most days, or a physical job.' },
];

// [constant, per year of age, per cm of height, per kg of weight]
const EER: Record<Body['sex'], Record<Activity, [number, number, number, number]>> = {
  female: {
    inactive: [584.9, -7.01, 5.72, 11.71],
    low: [575.77, -7.01, 6.6, 12.14],
    active: [710.25, -7.01, 6.54, 12.34],
    very: [511.83, -7.01, 9.07, 12.56],
  },
  male: {
    inactive: [753.07, -10.83, 6.5, 14.1],
    low: [581.47, -10.83, 8.3, 14.94],
    active: [1004.82, -10.83, 6.52, 15.91],
    very: [-517.88, -10.83, 15.61, 19.11],
  },
};

export const CALORIE_FLOOR: Record<Body['sex'], number> = { female: 1200, male: 1500 };

export type GoalMode = 'lose' | 'maintain' | 'build' | 'bulk';

export type Targets = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Maintenance calories before the goal is applied. */
  maintenance: number;
  mode: GoalMode;
  /** True when the 1,200 / 1,500 floor raised the calories. */
  floored: boolean;
};

/** Why there are no targets, in words for the screen; null when there are. */
export function noTargetsReason(body: Body | null, lb: number | null, now = new Date()): string | null {
  if (!body) return 'Add a few details to get your daily targets.';
  if (body.pregnant) {
    return 'Calorie and protein needs change while pregnant or breastfeeding, so we don’t set targets. Your doctor or a registered dietitian can give you numbers that fit.';
  }
  if (ageOf(body, now) < 19) {
    return 'These targets are made for adults 19 and over. A doctor or registered dietitian can help with targets for teens.';
  }
  if (lb === null) return 'Add your weight to get your daily targets.';
  return null;
}

export function ageOf(body: Body, now = new Date()) {
  return now.getFullYear() - body.birthYear;
}

export function maintenanceCalories(body: Body, lb: number, now = new Date()) {
  const [k, a, h, w] = EER[body.sex][body.activity];
  return k + a * ageOf(body, now) + h * body.heightIn * 2.54 + w * lb * 0.45359237;
}

export function goalMode(profile: Profile): GoalMode {
  const goal = profile.answers?.goal;
  if (goal === 'lose-weight') return 'lose';
  if (goal === 'build-muscle') return bulkOn(profile) ? 'bulk' : 'build';
  return 'maintain';
}

const round = (x: number, to: number) => Math.round(x / to) * to;

/** Pure version for tests: targets from body, weight and goal. */
export function computeTargets(body: Body, lb: number, mode: GoalMode, now = new Date()): Targets {
  const kg = lb * 0.45359237;
  const maintenance = maintenanceCalories(body, lb, now);
  let calories = maintenance;
  let floored = false;
  if (mode === 'lose') {
    calories = maintenance - 500;
    if (calories < CALORIE_FLOOR[body.sex]) {
      calories = CALORIE_FLOOR[body.sex];
      floored = true;
    }
  } else if (mode === 'bulk') {
    calories = maintenance * 1.1;
  }
  calories = round(calories, 50);

  const perKg = mode === 'maintain' ? 1.2 : 1.6;
  let protein = round(kg * perKg, 5);
  protein = Math.min(protein, Math.floor((calories * 0.35) / 4 / 5) * 5);

  let fat = round((calories * 0.3) / 9, 5);
  let carbs = round((calories - protein * 4 - fat * 9) / 4, 5);
  if (carbs < 130) {
    // Keep the 130 g carb RDA by trimming fat, never below 20% of calories.
    const minFat = Math.ceil((calories * 0.2) / 9 / 5) * 5;
    fat = Math.max(minFat, round((calories - protein * 4 - 130 * 4) / 9, 5));
    carbs = round((calories - protein * 4 - fat * 9) / 4, 5);
  }
  return { calories, protein, carbs, fat, maintenance: round(maintenance, 50), mode, floored };
}

/** The user's targets, or null when noTargetsReason says why not. */
export function dailyTargets(profile: Profile, now = new Date()): Targets | null {
  const lb = latestWeight(profile);
  if (noTargetsReason(profile.body, lb, now) || !profile.body || lb === null) return null;
  return computeTargets(profile.body, lb, goalMode(profile), now);
}
