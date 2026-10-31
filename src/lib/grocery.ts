import { DANIEL_FAST_PLAN_ID } from '@/data/daniel-fast';
import { MEAL_SLOTS, recipeById, weekIsFree, type Aisle, type MealPrepPlan, type Recipe } from '@/data/meals';
import type { MealPrep, Profile } from '@/data/types';
import { addDays, daysSince } from '@/lib/dates';

export type GroceryItem = { key: string; name: string; amount: number; unit: string; aisle: Aisle };

const AISLE_ORDER: Aisle[] = ['Produce', 'Meat & fish', 'Dairy & eggs', 'Pantry', 'Frozen'];

export function weekRecipes(mealPrep: Pick<MealPrep, 'week'>): Recipe[] {
  return MEAL_SLOTS.map((slot) => recipeById(mealPrep.week[slot])).filter((r): r is Recipe => !!r);
}

/** Week of the month: days 1–7 are Week 1, 8–14 Week 2, 15–21 Week 3, and 22 to the end Week 4. */
export function weekOfMonth(date = new Date()) {
  return Math.min(4, Math.ceil(date.getDate() / 7));
}

/**
 * Which week of a plan to eat now. The Daniel Fast counts from the day the fast started;
 * every other plan follows the week of the month.
 */
export function currentPlanWeek(plan: MealPrepPlan, profile: Profile, now = new Date()) {
  if (plan.id === DANIEL_FAST_PLAN_ID && profile.danielFast) {
    const fastWeek = Math.floor(daysSince(profile.danielFast.start, now) / 7) + 1;
    return Math.min(plan.weeks.length, Math.max(1, fastWeek));
  }
  return ((weekOfMonth(now) - 1) % plan.weeks.length) + 1;
}

/** "Nov 8–14" for that week of this month (or of the fast). null for the fast plan when no fast is running. */
export function weekDates(plan: MealPrepPlan, weekNum: number, profile: Profile, now = new Date()): string | null {
  let start: Date;
  let end: Date;
  if (plan.id === DANIEL_FAST_PLAN_ID) {
    if (!profile.danielFast) return null;
    const [y, m, d] = profile.danielFast.start.split('-').map(Number);
    start = addDays(new Date(y, m - 1, d), (weekNum - 1) * 7);
    end = addDays(start, 6);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), (weekNum - 1) * 7 + 1);
    end = weekNum >= 4 ? new Date(now.getFullYear(), now.getMonth() + 1, 0) : addDays(start, 6);
  }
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
    minutes: recipes.reduce((s, r) => s + r.minutes, 0),
  };
}
