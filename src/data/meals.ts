import type { GoalId, MealSlot } from './types';
import { recipeNutrition } from '@/lib/nutrition';
import { MORE_RECIPES } from './recipes-more';

export const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];

export type Aisle = 'Produce' | 'Meat & fish' | 'Dairy & eggs' | 'Pantry' | 'Frozen';

/** Amount is per serving. The grocery list multiplies it by the number of prep days. */
export type Ingredient = { name: string; amount: number; unit: string; aisle: Aisle };

/** A recipe as written. Calories and macros are never typed in: they're worked out below. */
export type RecipeSource = {
  id: string;
  name: string;
  emoji: string;
  slot: MealSlot;
  free: boolean;
  goals: GoalId[];
  minutes: number;
  ingredients: Ingredient[];
  steps: string[];
  storage: string;
  /** Who the recipe is built for, so the recipe book can filter (default: everyone). */
  forWho?: 'her' | 'him';
};

/** Per serving, from USDA FoodData Central values for each ingredient (src/data/ingredients.ts). */
export type Recipe = RecipeSource & { calories: number; protein: number; carbs: number; fat: number };

const RECIPE_SOURCES: RecipeSource[] = [
  // Breakfast
  {
    id: 'overnight-oats',
    name: 'Overnight oats with berries',
    emoji: '🥣',
    slot: 'Breakfast',
    free: true,
    goals: ['get-active', 'more-energy', 'lose-weight'],
    minutes: 10,
    ingredients: [
      { name: 'Rolled oats', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: '2% milk', amount: 0.5, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Plain nonfat Greek yogurt', amount: 0.25, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Frozen blueberries', amount: 0.5, unit: 'cup', aisle: 'Frozen' },
      { name: 'Honey', amount: 1, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Line up one jar or container per day.',
      'Add ½ cup oats, ½ cup milk and ¼ cup Greek yogurt to each jar. Stir.',
      'Top with frozen berries and a drizzle of honey.',
      'Lid on and into the fridge. Eat cold, or microwave 1–2 min.',
    ],
    storage: 'Fridge up to 5 days.',
  },
  {
    id: 'egg-muffins',
    name: 'Egg muffins with spinach & peppers',
    emoji: '🧁',
    slot: 'Breakfast',
    free: false,
    goals: ['lose-weight', 'build-muscle'],
    minutes: 30,
    ingredients: [
      { name: 'Eggs', amount: 2.5, unit: '', aisle: 'Dairy & eggs' },
      { name: 'Baby spinach', amount: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Bell pepper', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Shredded cheddar', amount: 2, unit: 'tbsp', aisle: 'Dairy & eggs' },
    ],
    steps: [
      'Heat oven to 350°F (175°C). Grease a muffin tin.',
      'Chop the spinach and pepper small; divide between the muffin cups.',
      'Whisk the eggs with a pinch of salt and pepper, pour over the veggies.',
      'Sprinkle cheese on top. Bake 20–22 min until set in the middle.',
      'Cool 10 min, then pack 2–3 muffins per container.',
    ],
    storage: 'Fridge up to 4 days, or freeze up to 2 months. Microwave 30–45 sec.',
  },
  {
    id: 'protein-oats',
    name: 'Protein oats with banana',
    emoji: '🍌',
    slot: 'Breakfast',
    free: false,
    goals: ['build-muscle'],
    minutes: 10,
    ingredients: [
      { name: 'Rolled oats', amount: 0.75, unit: 'cup', aisle: 'Pantry' },
      { name: 'Whey protein powder', amount: 1, unit: 'scoop', aisle: 'Pantry' },
      { name: 'Banana', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Peanut butter', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: '2% milk', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
    ],
    steps: [
      'Portion dry oats and a scoop of protein powder into each container.',
      'Each morning: add milk, microwave 2 min, stir.',
      'Top with sliced banana and peanut butter.',
    ],
    storage: 'Dry mix keeps 2 weeks in the cupboard.',
  },
  {
    id: 'chia-pudding',
    name: 'Chia pudding with mango',
    emoji: '🥭',
    slot: 'Breakfast',
    free: false,
    goals: ['more-energy', 'get-active'],
    minutes: 10,
    ingredients: [
      { name: 'Chia seeds', amount: 1, unit: 'oz', aisle: 'Pantry' },
      { name: 'Unsweetened almond milk', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Mango chunks (fresh or frozen)', amount: 0.5, unit: 'cup', aisle: 'Frozen' },
      { name: 'Maple syrup', amount: 1, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'In each jar, stir 1 oz (28 g) chia seeds into ¾ cup almond milk with the maple syrup.',
      'Wait 5 minutes and stir again so it doesn’t clump.',
      'Top with frozen mango (it thaws overnight). Refrigerate.',
    ],
    storage: 'Fridge up to 5 days.',
  },

  // Lunch
  {
    id: 'chicken-rice-bowl',
    name: 'Chicken, rice & broccoli bowl',
    emoji: '🍗',
    slot: 'Lunch',
    free: true,
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    minutes: 35,
    ingredients: [
      { name: 'Chicken breast', amount: 0.35, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Brown rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Broccoli', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Olive oil', amount: 1, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Teriyaki sauce', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Start the rice (follow the package — brown rice takes about 30 min).',
      'Heat oven to 400°F (200°C). Rub chicken with oil, salt, pepper and garlic powder.',
      'Bake chicken 20–22 min until the thickest part reaches 165°F (74°C). Rest 5 min, then slice.',
      'Steam or microwave the broccoli 4–5 min until bright green.',
      'Divide rice, chicken and broccoli into containers. Add sauce when you eat.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'turkey-taco-bowl',
    name: 'Turkey taco lettuce bowls',
    emoji: '🌮',
    slot: 'Lunch',
    free: false,
    goals: ['lose-weight'],
    minutes: 20,
    ingredients: [
      { name: 'Ground turkey (93% lean)', amount: 0.3, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Taco seasoning', amount: 1, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Black beans (canned, rinsed)', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
      { name: 'Romaine lettuce', amount: 2, unit: 'cup', aisle: 'Produce' },
      { name: 'Salsa', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
    ],
    steps: [
      'Brown the turkey in a pan over medium-high heat, breaking it up, about 8 min.',
      'Stir in taco seasoning, rinsed beans and a splash of water. Simmer 3 min.',
      'Pack turkey in one container and chopped lettuce + salsa in another so the lettuce stays crisp.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'quinoa-salad',
    name: 'Quinoa chickpea salad',
    emoji: '🥗',
    slot: 'Lunch',
    free: false,
    goals: ['more-energy', 'get-active'],
    minutes: 25,
    ingredients: [
      { name: 'Quinoa (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Chickpeas (canned, rinsed)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Cucumber', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Cherry tomatoes', amount: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Feta', amount: 2, unit: 'tbsp', aisle: 'Dairy & eggs' },
      { name: 'Lemon (juice)', amount: 0.5, unit: '', aisle: 'Produce' },
    ],
    steps: [
      'Rinse quinoa, then simmer with twice as much water for 15 min. Let it cool.',
      'Chop cucumber and halve the tomatoes. Rinse the chickpeas.',
      'Toss everything with lemon juice, a drizzle of olive oil, salt and pepper.',
      'Top with feta and divide into containers.',
    ],
    storage: 'Fridge up to 5 days.',
  },
  {
    id: 'burrito-bowl',
    name: 'Beef & rice burrito bowl',
    emoji: '🌯',
    slot: 'Lunch',
    free: false,
    goals: ['build-muscle'],
    minutes: 30,
    ingredients: [
      { name: 'Lean ground beef (90% lean)', amount: 0.3, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'White rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Black beans (canned, rinsed)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Frozen corn', amount: 0.25, unit: 'cup', aisle: 'Frozen' },
      { name: 'Taco seasoning', amount: 1, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Salsa', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
    ],
    steps: [
      'Cook the rice.',
      'Brown the beef 8 min, drain any fat, stir in taco seasoning.',
      'Add rinsed beans and corn; cook 3 more min.',
      'Divide rice and beef mix into containers. Add salsa on top.',
    ],
    storage: 'Fridge up to 4 days, or freeze up to 2 months.',
  },

  // Snacks
  {
    id: 'apple-pb',
    name: 'Apple + peanut butter',
    emoji: '🍎',
    slot: 'Snack',
    free: true,
    goals: ['get-active', 'more-energy', 'lose-weight'],
    minutes: 5,
    ingredients: [
      { name: 'Apples', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Peanut butter', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: ['Spoon 2 tbsp peanut butter into small containers.', 'Grab an apple with it each day.'],
    storage: 'Keeps all week.',
  },
  {
    id: 'yogurt-cinnamon',
    name: 'Greek yogurt with cinnamon',
    emoji: '🥛',
    slot: 'Snack',
    free: false,
    goals: ['lose-weight', 'build-muscle'],
    minutes: 5,
    ingredients: [
      { name: 'Plain nonfat Greek yogurt', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Cinnamon', amount: 0.25, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: ['Portion ¾ cup yogurt into containers.', 'Dust with cinnamon.'],
    storage: 'Fridge up to 5 days.',
  },
  {
    id: 'cottage-pineapple',
    name: 'Cottage cheese & pineapple',
    emoji: '🍍',
    slot: 'Snack',
    free: false,
    goals: ['build-muscle'],
    minutes: 5,
    ingredients: [
      { name: 'Low-fat (2%) cottage cheese', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Pineapple chunks', amount: 0.5, unit: 'cup', aisle: 'Produce' },
    ],
    steps: ['Portion cottage cheese into containers.', 'Top with pineapple.'],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'trail-mix',
    name: 'Trail mix',
    emoji: '🥜',
    slot: 'Snack',
    free: false,
    goals: ['more-energy', 'get-active'],
    minutes: 5,
    ingredients: [{ name: 'Trail mix', amount: 0.25, unit: 'cup', aisle: 'Pantry' }],
    steps: ['Portion ¼ cup into small bags or containers so you don’t eat the whole bag.'],
    storage: 'Keeps for weeks.',
  },

  // Dinner
  {
    id: 'turkey-chili',
    name: 'Turkey chili',
    emoji: '🌶️',
    slot: 'Dinner',
    free: true,
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    minutes: 40,
    ingredients: [
      { name: 'Ground turkey (93% lean)', amount: 0.25, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Kidney beans (canned, rinsed)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Diced tomatoes (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Onion', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Chili seasoning', amount: 1, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Dice the onion. Soften it in a big pot with a little oil, 4 min.',
      'Add the turkey and brown it, about 8 min.',
      'Stir in chili seasoning, rinsed beans and tomatoes with their juice.',
      'Simmer 20 min, stirring now and then. Taste and add salt.',
      'Cool slightly, then ladle into containers.',
    ],
    storage: 'Fridge up to 4 days, or freeze up to 3 months.',
  },
  {
    id: 'sheet-pan-salmon',
    name: 'Sheet-pan salmon & veggies',
    emoji: '🐟',
    slot: 'Dinner',
    free: false,
    goals: ['lose-weight', 'more-energy'],
    minutes: 35,
    ingredients: [
      { name: 'Salmon fillet', amount: 5, unit: 'oz', aisle: 'Meat & fish' },
      { name: 'Sweet potatoes', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Zucchini', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Olive oil', amount: 2, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Heat oven to 425°F (220°C).',
      'Cube sweet potato and zucchini, toss with oil, salt and pepper. Roast 15 min.',
      'Push veggies aside, add salmon, season. Roast 12 more min until salmon flakes.',
      'Divide into containers.',
    ],
    storage: 'Fridge up to 3 days — eat this one early in the week.',
  },
  {
    id: 'chicken-pasta',
    name: 'Chicken pasta with spinach',
    emoji: '🍝',
    slot: 'Dinner',
    free: false,
    goals: ['build-muscle'],
    minutes: 30,
    ingredients: [
      { name: 'Chicken thighs (boneless)', amount: 0.4, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Whole-wheat pasta (dry)', amount: 2, unit: 'oz', aisle: 'Pantry' },
      { name: 'Marinara sauce', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Baby spinach', amount: 1, unit: 'cup', aisle: 'Produce' },
    ],
    steps: [
      'Boil the pasta in salted water per the package.',
      'Season chicken and bake at 400°F (200°C) for 25 min, or pan-cook 6 min per side.',
      'Slice chicken. Warm marinara in a pot and stir in spinach until wilted.',
      'Toss pasta with sauce, top with chicken, portion out.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'chicken-stir-fry',
    name: 'Chicken stir-fry',
    emoji: '🥢',
    slot: 'Dinner',
    free: false,
    goals: ['more-energy', 'get-active', 'lose-weight'],
    minutes: 25,
    ingredients: [
      { name: 'Chicken breast', amount: 0.3, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Frozen stir-fry veggies', amount: 5, unit: 'oz', aisle: 'Frozen' },
      { name: 'Soy sauce', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'White rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
    ],
    steps: [
      'Cook the rice.',
      'Slice chicken into thin strips. Cook in a hot pan with oil, 6–7 min.',
      'Add frozen veggies and soy sauce; cook 4–5 min until hot.',
      'Divide over rice in containers.',
    ],
    storage: 'Fridge up to 4 days.',
  },

  // More everyday recipes, so each week of the month can have a different menu
  {
    id: 'breakfast-burritos',
    name: 'Freezer egg & bean breakfast burritos',
    emoji: '🌯',
    slot: 'Breakfast',
    free: false,
    goals: ['build-muscle', 'get-active', 'more-energy'],
    minutes: 30,
    ingredients: [
      { name: 'Eggs', amount: 2, unit: '', aisle: 'Dairy & eggs' },
      { name: 'Whole-wheat tortillas', amount: 1, unit: '', aisle: 'Pantry' },
      { name: 'Black beans (canned, rinsed)', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
      { name: 'Shredded cheddar', amount: 2, unit: 'tbsp', aisle: 'Dairy & eggs' },
      { name: 'Salsa', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Scramble the eggs in a big pan with a pinch of salt.',
      'Warm the rinsed beans. Warm the tortillas for a few seconds so they fold without cracking.',
      'Fill each tortilla with eggs, beans, cheese and salsa. Roll up tight, tucking in the sides.',
      'Wrap each one in foil and freeze.',
      'Each morning: unwrap, cover with a damp paper towel and microwave 2 min, flipping halfway.',
    ],
    storage: 'Freezer up to 2 months.',
  },
  {
    id: 'greek-chicken-bowl',
    name: 'Greek chicken bowl with cucumber & rice',
    emoji: '🥙',
    slot: 'Lunch',
    free: false,
    goals: ['lose-weight', 'build-muscle'],
    minutes: 30,
    ingredients: [
      { name: 'Chicken breast', amount: 0.33, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Brown rice (dry)', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
      { name: 'Cucumber', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Cherry tomatoes', amount: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Plain nonfat Greek yogurt', amount: 0.25, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Lemon (juice)', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Olive oil', amount: 1, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Start the rice.',
      'Rub the chicken with olive oil, lemon juice, salt, pepper and a pinch of oregano. Bake at 425°F (220°C) for 20 min.',
      'Chop the cucumber and halve the tomatoes.',
      'Stir a squeeze of lemon and a pinch of salt into the yogurt for a quick sauce.',
      'Slice the chicken and divide everything into containers, sauce on the side.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'eggs-grapes',
    name: 'Hard-boiled eggs & grapes',
    emoji: '🥚',
    slot: 'Snack',
    free: true,
    goals: ['lose-weight', 'build-muscle', 'get-active'],
    minutes: 15,
    ingredients: [
      { name: 'Eggs', amount: 2, unit: '', aisle: 'Dairy & eggs' },
      { name: 'Grapes', amount: 0.75, unit: 'cup', aisle: 'Produce' },
    ],
    steps: [
      'Cover the eggs with water, bring to a boil, then turn off the heat and cover for 11 min.',
      'Move them to cold water for 5 min. Peel, or leave the shells on to keep them fresher.',
      'Pack 2 eggs with a handful of grapes per container.',
    ],
    storage: 'Fridge up to 5 days.',
  },
  {
    id: 'beef-broccoli',
    name: 'Beef & broccoli with rice',
    emoji: '🥦',
    slot: 'Dinner',
    free: false,
    goals: ['build-muscle', 'more-energy'],
    minutes: 30,
    ingredients: [
      { name: 'Flank steak', amount: 0.33, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Broccoli', amount: 1.5, unit: 'cup', aisle: 'Produce' },
      { name: 'White rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Soy sauce', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Garlic cloves', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Olive oil', amount: 1, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Start the rice.',
      'Slice the steak thin, across the grain.',
      'Sear the steak in a hot pan with the oil, 2–3 min. Take it out.',
      'Add the broccoli, minced garlic and a splash of water. Cover and steam 4 min.',
      'Put the steak back, add the soy sauce and toss. Divide over rice.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'turkey-meatballs',
    name: 'Turkey meatballs, marinara & green beans',
    emoji: '🍝',
    slot: 'Dinner',
    free: false,
    goals: ['lose-weight', 'get-active'],
    minutes: 35,
    ingredients: [
      { name: 'Ground turkey (93% lean)', amount: 0.3, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Eggs', amount: 0.25, unit: '', aisle: 'Dairy & eggs' },
      { name: 'Breadcrumbs', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Marinara sauce', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Green beans', amount: 1.5, unit: 'cup', aisle: 'Produce' },
    ],
    steps: [
      'Heat oven to 400°F (200°C).',
      'Mix the turkey, egg, breadcrumbs, salt and pepper. Roll into golf-ball meatballs.',
      'Bake on a lined sheet 18–20 min, adding the green beans to the pan for the last 12 min.',
      'Warm the marinara and spoon it over the meatballs in each container.',
    ],
    storage: 'Fridge up to 4 days, or freeze the meatballs up to 3 months.',
  },

  // Bulk Fuel (high calorie)
  {
    id: 'bulk-pb-shake',
    name: 'Peanut butter banana oat shake',
    emoji: '🥤',
    slot: 'Breakfast',
    free: false,
    goals: ['build-muscle'],
    minutes: 10,
    ingredients: [
      { name: 'Rolled oats', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Whey protein powder', amount: 1, unit: 'scoop', aisle: 'Pantry' },
      { name: 'Banana', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Peanut butter', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
      { name: '2% milk', amount: 1.5, unit: 'cup', aisle: 'Dairy & eggs' },
    ],
    steps: [
      'Fill one bag or jar per day with the oats and a scoop of protein powder.',
      'Peel and slice the bananas, then freeze them in portions.',
      'Each morning: blend a dry pack, a frozen banana, the peanut butter and 1½ cups milk.',
    ],
    storage: 'Dry packs keep 2 weeks; frozen banana up to 3 months.',
  },
  {
    id: 'bulk-yogurt-bowl',
    name: 'Greek yogurt granola bowl',
    emoji: '🍯',
    slot: 'Snack',
    free: false,
    goals: ['build-muscle'],
    minutes: 5,
    ingredients: [
      { name: 'Plain nonfat Greek yogurt', amount: 1, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Granola', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Honey', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Portion 1 cup yogurt into each container.',
      'Pack the granola separately so it stays crunchy. Add it and the honey when you eat.',
    ],
    storage: 'Fridge up to 5 days.',
  },
  {
    id: 'bulk-pancakes',
    name: 'Protein pancakes with peanut butter & banana',
    emoji: '🥞',
    slot: 'Breakfast',
    free: false,
    goals: ['build-muscle'],
    minutes: 30,
    ingredients: [
      { name: 'Rolled oats', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Eggs', amount: 2, unit: '', aisle: 'Dairy & eggs' },
      { name: 'Whey protein powder', amount: 1, unit: 'scoop', aisle: 'Pantry' },
      { name: 'Banana', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Peanut butter', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Maple syrup', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Blend the oats, eggs, protein powder and half the bananas until smooth. Rest 5 min.',
      'Cook ¼-cup scoops in a greased pan over medium heat, about 2 min per side.',
      'Cool, then stack the pancakes in containers with baking paper between them.',
      'Each morning: microwave 45–60 sec, top with peanut butter, sliced banana and syrup.',
    ],
    storage: 'Fridge up to 4 days, or freeze up to 2 months.',
  },
  {
    id: 'bulk-egg-bagel',
    name: 'Egg, sausage & cheese bagels + a glass of milk',
    emoji: '🥯',
    slot: 'Breakfast',
    free: false,
    goals: ['build-muscle'],
    minutes: 25,
    ingredients: [
      { name: 'Bagels', amount: 1, unit: '', aisle: 'Pantry' },
      { name: 'Eggs', amount: 2, unit: '', aisle: 'Dairy & eggs' },
      { name: 'Turkey breakfast sausage links', amount: 2, unit: '', aisle: 'Meat & fish' },
      { name: 'American cheese slices', amount: 1, unit: '', aisle: 'Dairy & eggs' },
      { name: '2% milk', amount: 1, unit: 'cup', aisle: 'Dairy & eggs' },
    ],
    steps: [
      'Bake the sausage links at 400°F (200°C) for 12 min.',
      'Whisk the eggs and pour into a greased baking dish. Bake 12–15 min, then cut into squares.',
      'Build each bagel: egg square, 2 sausage links (sliced in half), a cheese slice. Wrap in foil.',
      'Each morning: microwave 1–1½ min (out of the foil) and have it with a cup of milk.',
    ],
    storage: 'Fridge up to 4 days, or freeze up to 1 month.',
  },
  {
    id: 'bulk-chicken-sweet-potato',
    name: 'Chicken thigh, sweet potato & avocado bowl',
    emoji: '🍠',
    slot: 'Lunch',
    free: false,
    goals: ['build-muscle'],
    minutes: 40,
    ingredients: [
      { name: 'Chicken thighs (boneless)', amount: 0.45, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Sweet potatoes', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Brown rice (dry)', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
      { name: 'Avocado', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Olive oil', amount: 3, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Heat oven to 425°F (220°C). Start the rice.',
      'Cube the sweet potatoes and toss with half the oil, salt and paprika. Roast 30 min.',
      'Season the chicken and roast it on a second pan for 22–25 min.',
      'Slice the chicken and divide everything into containers.',
      'Add the avocado fresh on the day you eat it.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'bulk-steak-potatoes',
    name: 'Steak, garlic potatoes & green beans',
    emoji: '🥩',
    slot: 'Dinner',
    free: false,
    goals: ['build-muscle'],
    minutes: 35,
    ingredients: [
      { name: 'Flank steak', amount: 0.4, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Red potatoes', amount: 1.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Green beans', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Butter', amount: 1, unit: 'tbsp', aisle: 'Dairy & eggs' },
      { name: 'Garlic cloves', amount: 1, unit: '', aisle: 'Produce' },
    ],
    steps: [
      'Heat oven to 425°F (220°C). Halve the potatoes and roast with a little oil and salt, 25 min.',
      'Add the green beans to the pan for the last 10 min.',
      'Pat the steak dry, season well and sear 4 min per side. Rest 5 min, then slice.',
      'Melt the butter with minced garlic and pour it over the potatoes.',
      'Divide into containers.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'bulk-pbj',
    name: 'PB&J sandwich + a glass of milk',
    emoji: '🥪',
    slot: 'Snack',
    free: false,
    goals: ['build-muscle'],
    minutes: 10,
    ingredients: [
      { name: 'Whole-wheat bread slices', amount: 2, unit: '', aisle: 'Pantry' },
      { name: 'Peanut butter', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Jam', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: '2% milk', amount: 1, unit: 'cup', aisle: 'Dairy & eggs' },
    ],
    steps: [
      'Make all the sandwiches at once and wrap each one.',
      'Have one with a cup of milk mid-afternoon.',
    ],
    storage: 'Fridge up to 3 days, or freeze up to 1 month (thaws by lunchtime).',
  },
  {
    id: 'bulk-trail-cheese',
    name: 'Big trail mix & string cheese',
    emoji: '🧀',
    slot: 'Snack',
    free: false,
    goals: ['build-muscle'],
    minutes: 5,
    ingredients: [
      { name: 'Trail mix', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'String cheese', amount: 2, unit: '', aisle: 'Dairy & eggs' },
    ],
    steps: ['Portion ½ cup trail mix into small bags.', 'Grab 2 string cheeses with it each day.'],
    storage: 'Trail mix keeps all week; cheese in the fridge.',
  },
  {
    id: 'bulk-cottage-bowl',
    name: 'Cottage cheese granola bowl',
    emoji: '🍍',
    slot: 'Snack',
    free: false,
    goals: ['build-muscle'],
    minutes: 5,
    ingredients: [
      { name: 'Low-fat (2%) cottage cheese', amount: 1, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Granola', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Pineapple chunks', amount: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Honey', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Portion 1 cup cottage cheese and the pineapple into each container.',
      'Pack the granola separately so it stays crunchy. Add it and the honey when you eat.',
    ],
    storage: 'Fridge up to 5 days.',
  },

  // Daniel Fast (plant-based: no meat, dairy, eggs, sugar, white flour or caffeine)
  {
    id: 'df-apple-oats',
    name: 'Apple cinnamon oats',
    emoji: '🍏',
    slot: 'Breakfast',
    free: true,
    goals: ['get-active', 'more-energy', 'lose-weight'],
    minutes: 25,
    ingredients: [
      { name: 'Steel-cut oats', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
      { name: 'Apples', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Walnuts', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Cinnamon', amount: 0.5, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Simmer the oats with 4 times as much water for 20–25 min, stirring now and then.',
      'Dice the apples and stir them in with the cinnamon for the last 5 min.',
      'Divide into containers and top with chopped walnuts.',
      'Each morning: add a splash of water and microwave 1–2 min.',
    ],
    storage: 'Fridge up to 5 days.',
  },
  {
    id: 'df-smoothie-packs',
    name: 'Berry spinach smoothie packs',
    emoji: '🫐',
    slot: 'Breakfast',
    free: false,
    goals: ['more-energy', 'lose-weight'],
    minutes: 10,
    ingredients: [
      { name: 'Frozen blueberries', amount: 1, unit: 'cup', aisle: 'Frozen' },
      { name: 'Banana', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Baby spinach', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Ground flaxseed', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Unsweetened almond milk', amount: 1, unit: 'cup', aisle: 'Dairy & eggs' },
    ],
    steps: [
      'Fill one freezer bag per day with berries, sliced banana, spinach and flaxseed.',
      'Freeze flat.',
      'Each morning: tip a bag into the blender with 1 cup almond milk and blend.',
    ],
    storage: 'Freezer up to 3 months.',
  },
  {
    id: 'df-lentil-soup',
    name: 'Hearty lentil vegetable soup',
    emoji: '🍲',
    slot: 'Lunch',
    free: true,
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    minutes: 40,
    ingredients: [
      { name: 'Brown lentils (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Carrots', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Onion', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Diced tomatoes (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Vegetable broth', amount: 1.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Ground cumin', amount: 0.5, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Dice the onion and carrots. Soften them in a big pot with a little olive oil, 5 min.',
      'Add rinsed lentils, tomatoes, broth and cumin.',
      'Simmer 25–30 min until the lentils are tender. Season with salt and pepper.',
      'Cool slightly, then ladle into containers.',
    ],
    storage: 'Fridge up to 5 days, or freeze up to 3 months.',
  },
  {
    id: 'df-quinoa-bowl',
    name: 'Black bean quinoa bowl',
    emoji: '🥙',
    slot: 'Lunch',
    free: false,
    goals: ['build-muscle', 'more-energy'],
    minutes: 25,
    ingredients: [
      { name: 'Quinoa (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Black beans (canned, rinsed)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Frozen corn', amount: 0.25, unit: 'cup', aisle: 'Frozen' },
      { name: 'Bell pepper', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Lime (juice)', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Avocado', amount: 0.5, unit: '', aisle: 'Produce' },
    ],
    steps: [
      'Rinse quinoa, then simmer with twice as much water for 15 min.',
      'Warm the rinsed beans and corn together. Dice the pepper.',
      'Divide quinoa, beans, corn and pepper into containers. Squeeze lime over the top.',
      'Slice the avocado fresh on the day you eat it.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'df-veggies-hummus',
    name: 'Veggies & hummus',
    emoji: '🥕',
    slot: 'Snack',
    free: true,
    goals: ['lose-weight', 'get-active', 'more-energy'],
    minutes: 10,
    ingredients: [
      { name: 'Baby carrots', amount: 10, unit: '', aisle: 'Produce' },
      { name: 'Cucumber', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Hummus', amount: 0.25, unit: 'cup', aisle: 'Dairy & eggs' },
    ],
    steps: ['Slice the cucumber.', 'Pack veggies with ¼ cup hummus in small containers.'],
    storage: 'Fridge up to 5 days.',
  },
  {
    id: 'df-almonds-orange',
    name: 'Almonds & an orange',
    emoji: '🍊',
    slot: 'Snack',
    free: false,
    goals: ['more-energy', 'build-muscle'],
    minutes: 5,
    ingredients: [
      { name: 'Raw almonds', amount: 1, unit: 'oz', aisle: 'Pantry' },
      { name: 'Oranges', amount: 1, unit: '', aisle: 'Produce' },
    ],
    steps: ['Portion 1 oz (about 23) almonds into small bags.', 'Grab an orange with it each day.'],
    storage: 'Keeps all week.',
  },
  {
    id: 'df-chickpea-curry',
    name: 'Chickpea spinach curry with brown rice',
    emoji: '🍛',
    slot: 'Dinner',
    free: true,
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    minutes: 40,
    ingredients: [
      { name: 'Chickpeas (canned, rinsed)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Coconut milk (canned)', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Diced tomatoes (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Baby spinach', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Onion', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Curry powder', amount: 1, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Brown rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
    ],
    steps: [
      'Start the brown rice (about 30 min).',
      'Dice the onion and soften it in a pot with a little oil, 4 min. Stir in the curry powder.',
      'Add rinsed chickpeas, tomatoes and coconut milk. Simmer 15 min.',
      'Stir in the spinach until it wilts. Season with salt.',
      'Divide rice and curry into containers.',
    ],
    storage: 'Fridge up to 4 days, or freeze up to 2 months.',
  },
  {
    id: 'df-stuffed-sweet-potato',
    name: 'Black bean stuffed sweet potatoes',
    emoji: '🍠',
    slot: 'Dinner',
    free: false,
    goals: ['lose-weight', 'get-active'],
    minutes: 50,
    ingredients: [
      { name: 'Sweet potatoes', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Black beans (canned, rinsed)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Broccoli', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Salsa', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Heat oven to 400°F (200°C). Poke the sweet potatoes with a fork and bake 45 min until soft.',
      'Steam or microwave the broccoli 4–5 min.',
      'Split each potato, stuff with warmed beans and broccoli, and pack with salsa on the side.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'df-sweet-potato-hash',
    name: 'Sweet potato & black bean breakfast hash',
    emoji: '🍳',
    slot: 'Breakfast',
    free: true,
    goals: ['more-energy', 'get-active', 'lose-weight'],
    minutes: 30,
    ingredients: [
      { name: 'Sweet potatoes', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Black beans (canned, rinsed)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Bell pepper', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Onion', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Baby spinach', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Olive oil', amount: 2, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Dice the sweet potatoes small. Cook in a big pan with the oil, covered, 10 min, stirring now and then.',
      'Add the diced onion and pepper; cook 5 min more until browned.',
      'Stir in the rinsed beans and spinach until the spinach wilts. Season with salt, pepper and cumin.',
      'Divide into containers. Microwave 1–2 min each morning.',
    ],
    storage: 'Fridge up to 4 days.',
  },
  {
    id: 'df-veggie-chili',
    name: 'Three-bean veggie chili',
    emoji: '🌶️',
    slot: 'Lunch',
    free: true,
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    minutes: 40,
    ingredients: [
      { name: 'Kidney beans (canned, rinsed)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Black beans (canned, rinsed)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Chickpeas (canned, rinsed)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Diced tomatoes (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Bell pepper', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Onion', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Frozen corn', amount: 0.25, unit: 'cup', aisle: 'Frozen' },
      { name: 'Chili powder', amount: 1, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Dice the onion and pepper. Soften them in a big pot with a little olive oil, 5 min.',
      'Add the chili powder and stir 30 sec.',
      'Add all the rinsed beans, tomatoes and corn. Simmer 25 min. Season with salt.',
      'Cool slightly, then ladle into containers.',
    ],
    storage: 'Fridge up to 5 days, or freeze up to 3 months.',
  },
  {
    id: 'df-roasted-chickpeas',
    name: 'Crispy roasted chickpeas & an apple',
    emoji: '🫘',
    slot: 'Snack',
    free: true,
    goals: ['lose-weight', 'more-energy', 'get-active'],
    minutes: 35,
    ingredients: [
      { name: 'Chickpeas (canned, rinsed)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Olive oil', amount: 1, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Smoked paprika', amount: 0.5, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Apples', amount: 1, unit: '', aisle: 'Produce' },
    ],
    steps: [
      'Heat oven to 400°F (200°C). Rinse the chickpeas and dry them really well with a towel.',
      'Toss with the oil, paprika and salt. Roast 25–30 min, shaking the pan halfway, until crunchy.',
      'Cool completely, then portion into small containers. Grab an apple with each.',
    ],
    storage: 'Keeps 5 days in an airtight container (not the fridge, or they go soft).',
  },
  {
    id: 'df-tofu-stir-fry',
    name: 'Tofu veggie stir-fry with brown rice',
    emoji: '🥢',
    slot: 'Dinner',
    free: true,
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    minutes: 35,
    ingredients: [
      { name: 'Firm tofu', amount: 5, unit: 'oz', aisle: 'Produce' },
      { name: 'Frozen stir-fry veggies', amount: 5, unit: 'oz', aisle: 'Frozen' },
      { name: 'Brown rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Coconut aminos (soy sauce swap)', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Olive oil', amount: 2, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'Start the brown rice (about 30 min).',
      'Press the tofu between towels for 10 min, then cut into cubes.',
      'Brown the tofu in a hot pan with the oil, 8–10 min, turning a few times.',
      'Add the frozen veggies and coconut aminos; cook 5 min until hot.',
      'Divide over rice in containers.',
    ],
    storage: 'Fridge up to 4 days.',
  },
];

export const RECIPES: Recipe[] = [...RECIPE_SOURCES, ...MORE_RECIPES].map((r) => ({ ...r, ...recipeNutrition(r.ingredients).macros }));

/** Daniel Fast recipes all use the "df-" id prefix. */
export function isDanielFastRecipe(r: Recipe) {
  return r.id.startsWith('df-');
}

export function recipeById(id: string | null | undefined) {
  return RECIPES.find((r) => r.id === id);
}

export type MealPrepPlan = {
  id: string;
  title: string;
  emoji: string;
  goals: GoalId[];
  free: boolean;
  /** Plain words only; calorie and protein numbers are worked out from the recipes (planStats). */
  summary: string;
  /** Who the plan is built for. Plans without one suit anyone. */
  forWho?: 'her' | 'him';
  /**
   * One menu per week. Plans rotate week after week (8 different menus in a row, then start
   * again), counted from the Monday the plan was started. The Daniel Fast has one menu per
   * week of the fast instead.
   */
  weeks: Record<MealSlot, string>[];
  /** On a free plan, how many weeks free users get; the rest need Plus. */
  freeWeeks?: number;
};

const week = (Breakfast: string, Lunch: string, Snack: string, Dinner: string) => ({ Breakfast, Lunch, Snack, Dinner });

// Each week's daily total (one of each meal) is checked by scripts/check-nutrition.ts.
export const MEAL_PLANS: MealPrepPlan[] = [
  {
    id: 'easy-starter',
    title: 'Easy Starter Prep',
    emoji: '🥗',
    goals: ['get-active', 'more-energy', 'lose-weight'],
    free: true,
    summary: 'Simple, balanced meals. Perfect for your first meal-prep Sunday.',
    freeWeeks: 1,
    weeks: [
      week('overnight-oats', 'chicken-rice-bowl', 'apple-pb', 'turkey-chili'),
      week('turkey-egg-wrap', 'quinoa-salad', 'eggs-grapes', 'chicken-stir-fry'),
      week('spinach-feta-scramble', 'turkey-hummus-wrap', 'cottage-pineapple', 'sheet-pan-salmon'),
      week('berry-yogurt-parfait', 'burrito-bowl', 'trail-mix', 'turkey-meatballs'),
      week('spinach-feta-scramble', 'chicken-rice-bowl', 'cottage-berries', 'lemon-salmon-asparagus'),
      week('egg-muffins', 'greek-chicken-bowl', 'cheese-almonds', 'chicken-stir-fry'),
      week('overnight-oats', 'burrito-bowl', 'apple-pb', 'turkey-stuffed-peppers'),
      week('protein-oats', 'tuna-chickpea-salad', 'edamame-orange', 'garlic-shrimp-pasta'),
    ],
  },
  {
    id: 'her-lean-strong',
    title: 'Her Lean & Strong',
    emoji: '🌸',
    goals: ['lose-weight', 'get-active'],
    forWho: 'her',
    free: true,
    freeWeeks: 1,
    summary:
      'High-protein meals for women losing fat while keeping muscle, with iron and calcium foods like lean beef, beans, spinach, yogurt and cheese.',
    weeks: [
      week('spinach-feta-scramble', 'tuna-chickpea-salad', 'edamame-orange', 'lemon-salmon-asparagus'),
      week('berry-yogurt-parfait', 'greek-chicken-bowl', 'cottage-berries', 'turkey-stuffed-peppers'),
      week('overnight-oats', 'steak-kale-bowl', 'yogurt-cinnamon', 'sheet-pan-salmon'),
      week('turkey-egg-wrap', 'chicken-rice-bowl', 'trail-mix', 'turkey-chili'),
      week('overnight-oats', 'turkey-hummus-wrap', 'turkey-roll-ups', 'garlic-shrimp-pasta'),
      week('egg-muffins', 'chicken-rice-bowl', 'cheese-almonds', 'pork-sweet-potato'),
      week('strawberry-seed-oats', 'tuna-chickpea-salad', 'yogurt-cinnamon', 'beef-broccoli'),
      week('turkey-egg-wrap', 'quinoa-salad', 'eggs-grapes', 'chicken-stir-fry'),
    ],
  },
  {
    id: 'her-strength-fuel',
    title: 'Her Strength Fuel',
    emoji: '🏋️‍♀️',
    goals: ['build-muscle'],
    forWho: 'her',
    free: false,
    summary: 'More food and protein for women training to get stronger and build muscle.',
    weeks: [
      week('spinach-feta-scramble', 'greek-chicken-bowl', 'bulk-cottage-bowl', 'chicken-pasta'),
      week('bulk-egg-bagel', 'tuna-chickpea-salad', 'bulk-trail-cheese', 'garlic-shrimp-pasta'),
      week('chia-pudding', 'steak-kale-bowl', 'bulk-cottage-bowl', 'chicken-pasta'),
      week('turkey-egg-wrap', 'bulk-chicken-sweet-potato', 'cottage-pineapple', 'pork-sweet-potato'),
      week('berry-yogurt-parfait', 'turkey-taco-bowl', 'bulk-trail-cheese', 'bulk-steak-potatoes'),
      week('egg-muffins', 'chicken-rice-bowl', 'bulk-yogurt-bowl', 'sheet-pan-salmon'),
      week('bulk-pancakes', 'tuna-chickpea-salad', 'eggs-grapes', 'lemon-salmon-asparagus'),
      week('bulk-pb-shake', 'turkey-taco-bowl', 'cottage-berries', 'beef-broccoli'),
    ],
  },
  {
    id: 'lean-and-light',
    title: 'Lean & Light',
    emoji: '🔥',
    goals: ['lose-weight'],
    forWho: 'him',
    free: false,
    summary: 'Filling, high-protein meals for men cutting fat without going hungry.',
    weeks: [
      week('turkey-egg-wrap', 'burrito-bowl', 'yogurt-cinnamon', 'beef-broccoli'),
      week('pb-banana-toast', 'chicken-rice-bowl', 'edamame-orange', 'chicken-fajita-bowl'),
      week('turkey-egg-wrap', 'turkey-hummus-wrap', 'banana-protein-shake', 'chicken-stir-fry'),
      week('protein-oats', 'chicken-rice-bowl', 'cottage-pineapple', 'turkey-chili'),
      week('pb-banana-toast', 'burrito-bowl', 'turkey-roll-ups', 'pork-sweet-potato'),
      week('overnight-oats', 'chicken-burrito-wrap', 'banana-protein-shake', 'beef-sweet-potato-skillet'),
      week('breakfast-burritos', 'greek-chicken-bowl', 'apple-pb', 'chicken-fajita-bowl'),
      week('protein-oats', 'shrimp-edamame-bowl', 'turkey-roll-ups', 'sheet-pan-salmon'),
    ],
  },
  {
    id: 'strength-fuel',
    title: 'Strength Fuel',
    emoji: '💪',
    goals: ['build-muscle'],
    forWho: 'him',
    free: false,
    summary: 'More protein and carbs for men lifting to recover and get stronger.',
    weeks: [
      week('protein-oats', 'bulk-chicken-sweet-potato', 'banana-protein-shake', 'bulk-steak-potatoes'),
      week('bulk-pb-shake', 'greek-chicken-bowl', 'bulk-trail-cheese', 'garlic-shrimp-pasta'),
      week('bulk-pancakes', 'chicken-burrito-wrap', 'eggs-grapes', 'bulk-steak-potatoes'),
      week('bulk-pb-shake', 'greek-chicken-bowl', 'bulk-yogurt-bowl', 'beef-broccoli'),
      week('protein-oats', 'shrimp-edamame-bowl', 'bulk-cottage-bowl', 'chicken-stir-fry'),
      week('bulk-egg-bagel', 'chicken-burrito-wrap', 'bulk-pbj', 'pork-sweet-potato'),
      week('pb-banana-toast', 'chicken-rice-bowl', 'bulk-yogurt-bowl', 'chicken-pasta'),
      week('bulk-pancakes', 'burrito-bowl', 'bulk-cottage-bowl', 'sheet-pan-salmon'),
    ],
  },
  {
    id: 'energy-boost',
    title: 'Energy Boost',
    emoji: '⚡',
    goals: ['more-energy', 'get-active'],
    free: false,
    summary: 'Steady-energy meals with whole grains and healthy fats so you don’t crash at 3pm.',
    weeks: [
      week('protein-oats', 'chicken-burrito-wrap', 'edamame-orange', 'turkey-stuffed-peppers'),
      week('breakfast-burritos', 'steak-kale-bowl', 'banana-protein-shake', 'turkey-meatballs'),
      week('spinach-feta-scramble', 'chicken-rice-bowl', 'apple-pb', 'chicken-fajita-bowl'),
      week('protein-oats', 'turkey-hummus-wrap', 'cottage-pineapple', 'chicken-pasta'),
      week('spinach-feta-scramble', 'burrito-bowl', 'banana-protein-shake', 'garlic-shrimp-pasta'),
      week('breakfast-burritos', 'greek-chicken-bowl', 'eggs-grapes', 'chicken-stir-fry'),
      week('strawberry-seed-oats', 'tuna-chickpea-salad', 'cottage-berries', 'chicken-fajita-bowl'),
      week('egg-muffins', 'burrito-bowl', 'trail-mix', 'chicken-pasta'),
    ],
  },
  {
    id: 'bulk-fuel',
    title: 'Bulk Fuel',
    emoji: '🍚',
    goals: ['build-muscle'],
    forWho: 'him',
    free: false,
    summary: 'The biggest plan, for men gaining size the clean way. Add a shake if your target is higher.',
    weeks: [
      week('protein-oats', 'bulk-chicken-sweet-potato', 'bulk-yogurt-bowl', 'bulk-steak-potatoes'),
      week('bulk-pb-shake', 'burrito-bowl', 'bulk-pbj', 'beef-broccoli'),
      week('bulk-pancakes', 'bulk-chicken-sweet-potato', 'bulk-yogurt-bowl', 'garlic-shrimp-pasta'),
      week('bulk-egg-bagel', 'burrito-bowl', 'bulk-cottage-bowl', 'chicken-fajita-bowl'),
      week('bulk-pb-shake', 'chicken-burrito-wrap', 'banana-protein-shake', 'bulk-turkey-pasta-bake'),
      week('bulk-egg-bagel', 'greek-chicken-bowl', 'bulk-pbj', 'bulk-beef-rice-bowl'),
      week('pb-banana-toast', 'chicken-burrito-wrap', 'bulk-cottage-bowl', 'bulk-steak-potatoes'),
      week('bulk-pancakes', 'chicken-rice-bowl', 'bulk-trail-cheese', 'bulk-beef-rice-bowl'),
    ],
  },
  {
    id: 'daniel-fast',
    title: 'Daniel Fast',
    emoji: '🌾',
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    free: true,
    summary: 'Plant-based meals for the 21-day Daniel Fast: no meat, dairy, sugar, white flour or caffeine.',
    // Three weeks: one for each week of the 21-day fast.
    weeks: [
      week('df-apple-oats', 'df-lentil-soup', 'df-veggies-hummus', 'df-chickpea-curry'),
      week('df-sweet-potato-hash', 'df-veggie-chili', 'df-roasted-chickpeas', 'df-tofu-stir-fry'),
      week('df-apple-oats', 'df-veggie-chili', 'df-roasted-chickpeas', 'df-chickpea-curry'),
    ],
  },
];

/** Lowest and highest daily calories across a plan's weeks, and the lowest daily protein. */
export function planStats(plan: MealPrepPlan) {
  const days = plan.weeks.map((w) => {
    const rs = MEAL_SLOTS.map((s) => recipeById(w[s])).filter((r): r is Recipe => !!r);
    return { calories: rs.reduce((t, r) => t + r.calories, 0), protein: rs.reduce((t, r) => t + r.protein, 0) };
  });
  const cals = days.map((d) => d.calories);
  return { minCalories: Math.min(...cals), maxCalories: Math.max(...cals), minProtein: Math.min(...days.map((d) => d.protein)) };
}

/** "1,250–1,500 cal a day" (rounded to the nearest 50) for a plan card. */
export function planCalorieLabel(plan: MealPrepPlan) {
  const { minCalories, maxCalories } = planStats(plan);
  const r = (n: number) => (Math.round(n / 50) * 50).toLocaleString('en-US');
  return r(minCalories) === r(maxCalories) ? `about ${r(minCalories)} cal a day` : `${r(minCalories)}–${r(maxCalories)} cal a day`;
}

export function mealPlanById(id: string) {
  return MEAL_PLANS.find((m) => m.id === id);
}

/** The menu for one week of a plan (1-based; past the end it wraps back to Week 1). */
export function planWeek(plan: MealPrepPlan, weekNum: number) {
  return plan.weeks[(Math.max(1, weekNum) - 1) % plan.weeks.length];
}

export function planRecipes(plan: MealPrepPlan, weekNum = 1) {
  const menu = planWeek(plan, weekNum);
  return MEAL_SLOTS.map((slot) => recipeById(menu[slot])).filter((r): r is Recipe => !!r);
}

/** Free users get the first `freeWeeks` of a free plan; Plus gets every week. */
export function weekIsFree(plan: MealPrepPlan, weekNum: number) {
  return plan.free && weekNum <= (plan.freeWeeks ?? plan.weeks.length);
}

/**
 * Plans for this goal first. With `sex` known, plans built for the other sex go last
 * (still listed, since anyone may pick any plan).
 */
export function recommendMealPlans(goal: GoalId | undefined, sex?: 'female' | 'male' | null) {
  const mine = sex === 'female' ? 'her' : sex === 'male' ? 'him' : null;
  const score = (p: MealPrepPlan) =>
    (goal && p.goals.includes(goal) ? 2 : 0) + (mine && p.forWho === mine ? 1 : 0) - (mine && p.forWho && p.forWho !== mine ? 3 : 0);
  return [...MEAL_PLANS].sort((a, b) => score(b) - score(a));
}
