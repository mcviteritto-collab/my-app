import rows from '@/data/usda-foods.json';
import type { FoodEntry, MealSlot } from '@/data/types';

/**
 * USDA FoodData Central "SR Legacy" foods (public domain, lab-analyzed), built from the official
 * CSV download by scripts/build-usda-foods.js. Each row, per 100 g:
 * [fdcId, name, calories, protein g, carbs g, fat g, household portions as [label, grams], everyday food 1/0].
 */
type Row = [number, string, number, number, number, number, [string, number][], 0 | 1];

export type UsdaFood = {
  fdcId: number;
  name: string;
  /** Per 100 g. */
  cal: number;
  protein: number;
  carbs: number;
  fat: number;
  portions: { label: string; grams: number }[];
};

export const FOOD_SOURCE = 'USDA FoodData Central (SR Legacy)';

const FOODS: UsdaFood[] = (rows as unknown as Row[]).map(([fdcId, name, cal, protein, carbs, fat, portions]) => ({
  fdcId,
  name,
  cal,
  protein,
  carbs,
  fat,
  portions: portions.map(([label, grams]) => ({ label, grams })),
}));

const BY_ID = new Map(FOODS.map((f) => [f.fdcId, f]));

export function foodById(fdcId: number | null | undefined): UsdaFood | undefined {
  return fdcId == null ? undefined : BY_ID.get(fdcId);
}

/** Precomputed once: lowercase words, the main name before the first comma, and ranking hints. */
const INDEX = (rows as unknown as Row[]).map((row) => {
  const name = row[1];
  const lower = name.toLowerCase();
  return {
    words: lower.split(/[^a-z0-9%]+/).filter(Boolean),
    head: lower.split(',')[0],
    popular: row[7] === 1,
    // Brand names are in capitals (e.g. "CHOBANI"); restaurant and baby foods are rarely what people mean.
    niche: /[A-Z]{3,}/.test(name) || /^(fast foods|restaurant|babyfood|infant formula)/.test(lower),
    length: name.length,
  };
});

/**
 * Every search word must start a word in the name ("egg" matches "eggs" but not "nutmeg").
 * Everyday foods rank first, then foods named after the words, then shorter, generic names.
 */
export function searchFoods(query: string, limit = 30): UsdaFood[] {
  const words = query.toLowerCase().split(/[^a-z0-9%]+/).filter(Boolean);
  if (!words.length) return [];
  const hits: { food: UsdaFood; score: number }[] = [];
  INDEX.forEach((f, i) => {
    if (!words.every((w) => f.words.some((fw) => fw.startsWith(w)))) return;
    let score = f.length / 10;
    if (f.popular) score -= 50;
    if (f.niche) score += 40;
    // Exact word matches beat prefixes ("egg" over "eggnog"); matches in the main name count most.
    for (const w of words) {
      if (f.words.includes(w) || f.words.includes(`${w}s`)) score -= 10;
      if (f.head.includes(w)) score -= 15;
    }
    hits.push({ food: FOODS[i], score });
  });
  return hits.sort((a, b) => a.score - b.score).slice(0, limit).map((h) => h.food);
}

const r1 = (x: number) => Math.round(x * 10) / 10;

/** Nutrients for an amount in grams. */
export function forGrams(food: UsdaFood, grams: number) {
  const k = grams / 100;
  return { cal: Math.round(food.cal * k), protein: r1(food.protein * k), carbs: r1(food.carbs * k), fat: r1(food.fat * k) };
}

export function dayEntries(log: FoodEntry[], day: string) {
  return log.filter((e) => e.day === day);
}

export function sumEntries(entries: FoodEntry[]) {
  return {
    cal: entries.reduce((s, e) => s + e.cal, 0),
    protein: r1(entries.reduce((s, e) => s + e.protein, 0)),
    carbs: r1(entries.reduce((s, e) => s + (e.carbs ?? 0), 0)),
    fat: r1(entries.reduce((s, e) => s + (e.fat ?? 0), 0)),
    /** Some lines have unknown carbs/fat, so those totals are a minimum. */
    partial: entries.some((e) => e.carbs === null || e.fat === null),
  };
}

/** The user's most recent distinct foods, newest first, for one-tap re-logging. */
export function recentFoods(log: FoodEntry[], limit = 8): FoodEntry[] {
  const seen = new Set<string>();
  const out: FoodEntry[] = [];
  for (let i = log.length - 1; i >= 0 && out.length < limit; i--) {
    const key = `${log[i].name}|${log[i].amount}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(log[i]);
  }
  return out;
}

/** Breakfast before 10:30, lunch until 2:30, snack until 5, then dinner. */
export function mealForNow(now = new Date()): MealSlot {
  const h = now.getHours() + now.getMinutes() / 60;
  return h < 10.5 ? 'Breakfast' : h < 14.5 ? 'Lunch' : h < 17 ? 'Snack' : 'Dinner';
}
