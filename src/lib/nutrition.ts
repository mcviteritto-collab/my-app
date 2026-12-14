import { INGREDIENT_FOODS } from '@/data/ingredients';
import type { FoodEntry } from '@/data/types';
import { foodById, forGrams } from '@/lib/food';

/** What one recipe ingredient adds, worked out from its USDA food and weight. */
export type IngredientNutrition = {
  name: string;
  grams: number | null;
  usdaName: string | null;
  cal: number;
  protein: number;
  carbs: number;
  fat: number;
  note?: string;
  /** False when the ingredient isn't in the USDA list, so it isn't in the totals. */
  counted: boolean;
};

export type Macros = { calories: number; protein: number; carbs: number; fat: number };

const r1 = (x: number) => Math.round(x * 10) / 10;

export function ingredientNutrition(i: { name: string; amount: number; unit: string }): IngredientNutrition {
  const match = INGREDIENT_FOODS[i.name];
  const food = foodById(match?.fdcId);
  const perUnit = match?.grams[i.unit];
  if (!match || !food || perUnit === undefined) {
    return { name: i.name, grams: null, usdaName: null, cal: 0, protein: 0, carbs: 0, fat: 0, note: match?.note, counted: false };
  }
  const grams = perUnit * i.amount;
  const n = forGrams(food, grams);
  return {
    name: i.name,
    grams: Math.round(grams),
    usdaName: food.name,
    cal: n.cal,
    protein: n.protein,
    carbs: n.carbs,
    fat: n.fat,
    note: match.note,
    counted: true,
  };
}

/** Per-serving calories and macros for a list of ingredients (amounts are per serving). */
export function recipeNutrition(ingredients: { name: string; amount: number; unit: string }[]) {
  const parts = ingredients.map(ingredientNutrition);
  const macros: Macros = {
    calories: Math.round(parts.reduce((s, p) => s + p.cal, 0)),
    protein: Math.round(parts.reduce((s, p) => s + p.protein, 0)),
    carbs: Math.round(parts.reduce((s, p) => s + p.carbs, 0)),
    fat: Math.round(parts.reduce((s, p) => s + p.fat, 0)),
  };
  return { macros, parts };
}

/** Scales macros by a number of servings (e.g. 1.5), rounding the way the food log shows them. */
export function scaleMacros(m: Macros, servings: number): Macros {
  return {
    calories: Math.round(m.calories * servings),
    protein: r1(m.protein * servings),
    carbs: r1(m.carbs * servings),
    fat: r1(m.fat * servings),
  };
}

/** Calories that come from each macro, as whole percents of the total. */
export function macroSplit(m: Macros) {
  const p = m.protein * 4;
  const c = m.carbs * 4;
  const f = m.fat * 9;
  const total = p + c + f || 1;
  return { protein: Math.round((p / total) * 100), carbs: Math.round((c / total) * 100), fat: Math.round((f / total) * 100) };
}

/** A food-log line for some servings of a recipe (the meal is added by whoever logs it). */
export function recipeLogEntry(
  r: { name: string } & Macros,
  servings: number
): Omit<FoodEntry, 'id' | 'day' | 'meal'> {
  const m = scaleMacros(r, servings);
  return {
    name: r.name,
    amount: servings === 1 ? '1 serving' : `${servings} servings`,
    cal: m.calories,
    protein: m.protein,
    carbs: m.carbs,
    fat: m.fat,
  };
}
