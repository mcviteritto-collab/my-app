import { DANIEL_FAST_PLAN_ID } from '@/data/daniel-fast';
import { MEAL_SLOTS, recipeById, weekIsFree, type Aisle, type MealPrepPlan, type Recipe } from '@/data/meals';
import type { MealPrep, Profile } from '@/data/types';
import { addDays, dayKey, daysSince, mondayOf } from '@/lib/dates';

export type GroceryItem = { key: string; name: string; amount: number; unit: string; aisle: Aisle };

const AISLE_ORDER: Aisle[] = ['Produce', 'Meat & fish', 'Dairy & eggs', 'Pantry', 'Frozen'];

export function weekRecipes(mealPrep: Pick<MealPrep, 'week'>): Recipe[] {
  return MEAL_SLOTS.map((slot) => recipeById(mealPrep.week[slot])).filter((r): r is Recipe => !!r);
}

const WEEK_MS = 7 * 24 * 3600 * 1000;
/** Used for plans picked before plans rotated, until they pick a plan again. */
const ROTATION_EPOCH = '2026-01-05';

/** "YYYY-MM-DD" of the Monday that makes `weekNum` the plan's week right now. */
export function planStartFor(weekNum: number, now = new Date()) {
  return dayKey(addDays(mondayOf(now), -(Math.max(1, weekNum) - 1) * 7));
}

/** Whole weeks from the plan's start Monday to this week's Monday (0 = the first week). */
function weeksIn(profile: Profile, now: Date) {
  const start = mondayOf(parseDay(profile.mealPrep.planStart ?? ROTATION_EPOCH));
  return Math.round((mondayOf(now).getTime() - start.getTime()) / WEEK_MS);
}

function parseDay(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Which week of a plan to eat now. The Daniel Fast counts from the day the fast started.
 * Every other plan rotates: a new menu each week from the Monday it was started, through
 * all of its weeks, then back to Week 1.
 */
export function currentPlanWeek(plan: MealPrepPlan, profile: Profile, now = new Date()) {
  if (plan.id === DANIEL_FAST_PLAN_ID && profile.danielFast) {
    const fastWeek = Math.floor(daysSince(profile.danielFast.start, now) / 7) + 1;
    return Math.min(plan.weeks.length, Math.max(1, fastWeek));
  }
  const n = plan.weeks.length;
  return (((weeksIn(profile, now) % n) + n) % n) + 1;
}

/** "Dec 15–21" for that week of the current round of the plan (or of the fast). null for the fast plan when no fast is running. */
export function weekDates(plan: MealPrepPlan, weekNum: number, profile: Profile, now = new Date()): string | null {
  let start: Date;
  if (plan.id === DANIEL_FAST_PLAN_ID) {
    if (!profile.danielFast) return null;
    start = addDays(parseDay(profile.danielFast.start), (weekNum - 1) * 7);
  } else {
    const thisWeek = currentPlanWeek(plan, profile, now);
    start = addDays(mondayOf(now), (weekNum - thisWeek) * 7);
  }
  const end = addDays(start, 6);
  const month = (x: Date) => x.toLocaleDateString(undefined, { month: 'short' });
  return start.getMonth() === end.getMonth()
    ? `${month(start)} ${start.getDate()}–${end.getDate()}`
    : `${month(start)} ${start.getDate()} – ${month(end)} ${end.getDate()}`;
}

/** Plus members get every week; free members get a free plan's free weeks. */
export function canUseWeek(plan: MealPrepPlan, weekNum: number, profile: Profile) {
  return profile.plan !== 'free' || weekIsFree(plan, weekNum);
}

/** Combines every chosen recipe's ingredients for the number of prep days, merging duplicates. */
export function groceryList(mealPrep: Pick<MealPrep, 'week' | 'days'>): { aisle: Aisle; items: GroceryItem[] }[] {
  const merged = new Map<string, GroceryItem>();
  for (const recipe of weekRecipes(mealPrep)) {
    for (const ing of recipe.ingredients) {
      const key = `${ing.name}|${ing.unit}`;
      const existing = merged.get(key);
      const amount = ing.amount * mealPrep.days;
      if (existing) existing.amount += amount;
      else merged.set(key, { key, name: ing.name, amount, unit: ing.unit, aisle: ing.aisle });
    }
  }
  return AISLE_ORDER.map((aisle) => ({
    aisle,
    items: [...merged.values()].filter((i) => i.aisle === aisle).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.items.length);
}

const FRACTIONS: [number, string][] = [
  [0.25, '¼'],
  [0.33, '⅓'],
  [0.5, '½'],
  [0.67, '⅔'],
  [0.75, '¾'],
];

/** "1.5 cup" → "1½ cups", "2.5 (eggs)" → "3". Whole items round up so you never buy too few. */
export function formatAmount(amount: number, unit: string) {
  if (!unit) return String(Math.ceil(amount - 0.01));
  if (unit === 'lb') return `${Math.round(amount * 10) / 10} lb`;
  if (unit === 'oz' || unit === 'scoop') {
    const n = Math.ceil(amount);
    return `${n} ${unit === 'scoop' && n !== 1 ? 'scoops' : unit}`;
  }
  const whole = Math.floor(amount);
  const rest = amount - whole;
  let frac = '';
  let w = whole;
  if (rest > 0.12) {
    const nearest = FRACTIONS.reduce((best, f) => (Math.abs(f[0] - rest) < Math.abs(best[0] - rest) ? f : best));
    if (rest > 0.87) w += 1;
    else frac = nearest[1];
  }
  const text = `${w || ''}${frac}` || '0';
  const plural = unit === 'cup' && amount > 1 ? 'cups' : unit;
  return `${text} ${plural}`;
}

export function shoppingLabel(item: GroceryItem) {
  return `${formatAmount(item.amount, item.unit)}${item.unit ? ' ' : ' × '}${item.name}`.replace('  ', ' ');
}

export function prepStepKey(recipeId: string, index: number) {
  return `${recipeId}:${index}`;
}

export function totals(recipes: Recipe[]) {
  return {
    calories: recipes.reduce((s, r) => s + r.calories, 0),
    protein: recipes.reduce((s, r) => s + r.protein, 0),
    carbs: recipes.reduce((s, r) => s + r.carbs, 0),
    fat: recipes.reduce((s, r) => s + r.fat, 0),
    minutes: recipes.reduce((s, r) => s + r.minutes, 0),
  };
}
