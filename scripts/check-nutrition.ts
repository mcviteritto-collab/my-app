/**
 * Checks the nutrition data before a release. Run from the project folder:
 *   npx tsx scripts/check-nutrition.ts
 *
 * - Every recipe ingredient maps to a USDA food (or is marked as not counted on purpose).
 * - Every recipe's macros add up to a sensible number (no zero-calorie meals).
 * - Meal plans never repeat a recipe in the same slot two weeks in a row (including the wrap
 *   from the last week back to Week 1), so the menu really rotates.
 * - A day on a women's plan never drops below 1,200 calories, and on a men's plan below 1,500
 *   (the floors in the 2013 AHA/ACC/TOS adult weight-management guideline).
 */
import { INGREDIENT_FOODS } from '../src/data/ingredients';
import { DANIEL_FAST_PLAN_ID } from '../src/data/daniel-fast';
import { MEAL_PLANS, MEAL_SLOTS, RECIPES, planStats, recipeById } from '../src/data/meals';
import { HER_PROGRAM } from '../src/data/her-program';

const problems: string[] = [];

for (const r of RECIPES) {
  for (const i of r.ingredients) {
    const f = INGREDIENT_FOODS[i.name];
    if (!f) problems.push(`${r.id}: "${i.name}" has no USDA food in src/data/ingredients.ts`);
    else if (f.fdcId !== null && f.grams[i.unit] === undefined)
      problems.push(`${r.id}: "${i.name}" has no gram weight for the unit "${i.unit}"`);
  }
  if (!(r.calories > 50)) problems.push(`${r.id}: only ${r.calories} calories, check its ingredients`);
}

for (const p of MEAL_PLANS) {
  p.weeks.forEach((w, i) => {
    for (const s of MEAL_SLOTS) {
      if (!recipeById(w[s])) problems.push(`${p.id} week ${i + 1}: unknown ${s} recipe "${w[s]}"`);
    }
  });
  if (p.id !== DANIEL_FAST_PLAN_ID && p.weeks.length > 1) {
    p.weeks.forEach((w, i) => {
      const next = p.weeks[(i + 1) % p.weeks.length];
      for (const s of MEAL_SLOTS)
        if (w[s] === next[s]) problems.push(`${p.id}: ${s} "${w[s]}" repeats in weeks ${i + 1} and ${((i + 1) % p.weeks.length) + 1}`);
    });
  }
  const { minCalories } = planStats(p);
  const floor = p.forWho === 'her' ? 1200 : p.forWho === 'him' ? 1500 : 0;
  if (minCalories < floor) problems.push(`${p.id}: a week has only ${minCalories} cal a day (floor ${floor})`);
}

const ids = new Set<string>();
for (const d of HER_PROGRAM) {
  if (ids.has(d.id)) problems.push(`Her Strength: duplicate day id ${d.id}`);
  ids.add(d.id);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${RECIPES.length} recipes, ${MEAL_PLANS.length} meal plans, ${HER_PROGRAM.length} Her Strength workouts.`);
for (const p of MEAL_PLANS) {
  const s = planStats(p);
  console.log(`  ${p.id}: ${s.minCalories}–${s.maxCalories} cal a day, at least ${s.minProtein} g protein`);
}
