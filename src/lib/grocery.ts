import { MEAL_SLOTS, recipeById, type Aisle, type Recipe } from '@/data/meals';
import type { MealPrep } from '@/data/types';

export type GroceryItem = { key: string; name: string; amount: number; unit: string; aisle: Aisle };

const AISLE_ORDER: Aisle[] = ['Produce', 'Meat & fish', 'Dairy & eggs', 'Pantry', 'Frozen'];

export function weekRecipes(mealPrep: MealPrep): Recipe[] {
  return MEAL_SLOTS.map((slot) => recipeById(mealPrep.week[slot])).filter((r): r is Recipe => !!r);
}

/** Combines every chosen recipe's ingredients for the number of prep days, merging duplicates. */
export function groceryList(mealPrep: MealPrep): { aisle: Aisle; items: GroceryItem[] }[] {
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
