import type { GoalId, MealSlot } from './types';

export const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];

export type Aisle = 'Produce' | 'Meat & fish' | 'Dairy & eggs' | 'Pantry' | 'Frozen';

/** Amount is per serving. The grocery list multiplies it by the number of prep days. */
export type Ingredient = { name: string; amount: number; unit: string; aisle: Aisle };

export type Recipe = {
  id: string;
  name: string;
  emoji: string;
  slot: MealSlot;
  free: boolean;
  goals: GoalId[];
  calories: number;
  protein: number;
  minutes: number;
  ingredients: Ingredient[];
  steps: string[];
  storage: string;
};

export const RECIPES: Recipe[] = [
  // Breakfast
  {
    id: 'overnight-oats',
    name: 'Overnight oats with berries',
    emoji: '🥣',
    slot: 'Breakfast',
    free: true,
    goals: ['get-active', 'more-energy', 'lose-weight'],
    calories: 350,
    protein: 15,
    minutes: 10,
    ingredients: [
      { name: 'Rolled oats', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Milk (any kind)', amount: 0.5, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Greek yogurt', amount: 0.25, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Frozen mixed berries', amount: 0.5, unit: 'cup', aisle: 'Frozen' },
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
    calories: 280,
    protein: 22,
    minutes: 30,
    ingredients: [
      { name: 'Eggs', amount: 2.5, unit: '', aisle: 'Dairy & eggs' },
      { name: 'Baby spinach', amount: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Bell pepper', amount: 0.25, unit: '', aisle: 'Produce' },
      { name: 'Shredded cheese', amount: 2, unit: 'tbsp', aisle: 'Dairy & eggs' },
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
    calories: 480,
    protein: 30,
    minutes: 10,
    ingredients: [
      { name: 'Rolled oats', amount: 0.75, unit: 'cup', aisle: 'Pantry' },
      { name: 'Protein powder', amount: 1, unit: 'scoop', aisle: 'Pantry' },
      { name: 'Banana', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Peanut butter', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Milk (any kind)', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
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
    calories: 320,
    protein: 12,
    minutes: 10,
    ingredients: [
      { name: 'Chia seeds', amount: 3, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Almond milk', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Frozen mango', amount: 0.5, unit: 'cup', aisle: 'Frozen' },
      { name: 'Maple syrup', amount: 1, unit: 'tsp', aisle: 'Pantry' },
    ],
    steps: [
      'In each jar, stir 3 tbsp chia seeds into ¾ cup almond milk with the maple syrup.',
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
    calories: 520,
    protein: 40,
    minutes: 35,
    ingredients: [
      { name: 'Chicken breast', amount: 0.35, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Brown rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Broccoli', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Olive oil', amount: 1, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Teriyaki or soy sauce', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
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
    calories: 450,
    protein: 38,
    minutes: 20,
    ingredients: [
      { name: 'Ground turkey', amount: 0.3, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Taco seasoning', amount: 1, unit: 'tsp', aisle: 'Pantry' },
      { name: 'Black beans (canned)', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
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
    calories: 500,
    protein: 20,
    minutes: 25,
    ingredients: [
      { name: 'Quinoa (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Chickpeas (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Cucumber', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Cherry tomatoes', amount: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Feta', amount: 2, unit: 'tbsp', aisle: 'Dairy & eggs' },
      { name: 'Lemon', amount: 0.5, unit: '', aisle: 'Produce' },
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
    calories: 680,
    protein: 45,
    minutes: 30,
    ingredients: [
      { name: 'Lean ground beef', amount: 0.3, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'White rice (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Black beans (canned)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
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
    calories: 280,
    protein: 8,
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
    calories: 150,
    protein: 15,
    minutes: 5,
    ingredients: [
      { name: 'Greek yogurt', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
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
    calories: 250,
    protein: 25,
    minutes: 5,
    ingredients: [
      { name: 'Cottage cheese', amount: 0.75, unit: 'cup', aisle: 'Dairy & eggs' },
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
    calories: 200,
    protein: 6,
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
    calories: 480,
    protein: 35,
    minutes: 40,
    ingredients: [
      { name: 'Ground turkey', amount: 0.25, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Kidney beans (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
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
    calories: 520,
    protein: 35,
    minutes: 35,
    ingredients: [
      { name: 'Salmon fillets', amount: 1, unit: '', aisle: 'Meat & fish' },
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
    calories: 650,
    protein: 48,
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
    calories: 550,
    protein: 40,
    minutes: 25,
    ingredients: [
      { name: 'Chicken breast', amount: 0.3, unit: 'lb', aisle: 'Meat & fish' },
      { name: 'Frozen stir-fry veggies', amount: 1.5, unit: 'cup', aisle: 'Frozen' },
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

  // Bulk Fuel (high calorie)
  {
    id: 'bulk-pb-shake',
    name: 'Peanut butter banana oat shake',
    emoji: '🥤',
    slot: 'Breakfast',
    free: false,
    goals: ['build-muscle'],
    calories: 750,
    protein: 45,
    minutes: 10,
    ingredients: [
      { name: 'Rolled oats', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Protein powder', amount: 1, unit: 'scoop', aisle: 'Pantry' },
      { name: 'Banana', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Peanut butter', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
      { name: 'Milk (any kind)', amount: 1.5, unit: 'cup', aisle: 'Dairy & eggs' },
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
    calories: 500,
    protein: 28,
    minutes: 5,
    ingredients: [
      { name: 'Greek yogurt', amount: 1, unit: 'cup', aisle: 'Dairy & eggs' },
      { name: 'Granola', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Honey', amount: 1, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Portion 1 cup yogurt into each container.',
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
    calories: 320,
    protein: 9,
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
    calories: 280,
    protein: 7,
    minutes: 10,
    ingredients: [
      { name: 'Frozen mixed berries', amount: 1, unit: 'cup', aisle: 'Frozen' },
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
    calories: 340,
    protein: 18,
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
    calories: 500,
    protein: 19,
    minutes: 25,
    ingredients: [
      { name: 'Quinoa (dry)', amount: 0.33, unit: 'cup', aisle: 'Pantry' },
      { name: 'Black beans (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Frozen corn', amount: 0.25, unit: 'cup', aisle: 'Frozen' },
      { name: 'Bell pepper', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Lime', amount: 0.5, unit: '', aisle: 'Produce' },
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
    calories: 200,
    protein: 7,
    minutes: 10,
    ingredients: [
      { name: 'Baby carrots', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Cucumber', amount: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Hummus (no added sugar)', amount: 0.25, unit: 'cup', aisle: 'Dairy & eggs' },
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
    calories: 240,
    protein: 7,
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
    calories: 560,
    protein: 17,
    minutes: 40,
    ingredients: [
      { name: 'Chickpeas (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Light coconut milk', amount: 0.25, unit: 'cup', aisle: 'Pantry' },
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
    calories: 450,
    protein: 15,
    minutes: 50,
    ingredients: [
      { name: 'Sweet potatoes', amount: 1, unit: '', aisle: 'Produce' },
      { name: 'Black beans (canned)', amount: 0.5, unit: 'cup', aisle: 'Pantry' },
      { name: 'Broccoli', amount: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Salsa (no added sugar)', amount: 2, unit: 'tbsp', aisle: 'Pantry' },
    ],
    steps: [
      'Heat oven to 400°F (200°C). Poke the sweet potatoes with a fork and bake 45 min until soft.',
      'Steam or microwave the broccoli 4–5 min.',
      'Split each potato, stuff with warmed beans and broccoli, and pack with salsa on the side.',
    ],
    storage: 'Fridge up to 4 days.',
  },
];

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
  summary: string;
  recipes: Record<MealSlot, string>;
};

export const MEAL_PLANS: MealPrepPlan[] = [
  {
    id: 'easy-starter',
    title: 'Easy Starter Prep',
    emoji: '🥗',
    goals: ['get-active', 'more-energy', 'lose-weight'],
    free: true,
    summary: 'Simple, balanced meals. Perfect for your first meal-prep Sunday.',
    recipes: { Breakfast: 'overnight-oats', Lunch: 'chicken-rice-bowl', Snack: 'apple-pb', Dinner: 'turkey-chili' },
  },
  {
    id: 'lean-and-light',
    title: 'Lean & Light',
    emoji: '🔥',
    goals: ['lose-weight'],
    free: false,
    summary: 'Filling, high-protein meals around 1,400 calories a day to support fat loss.',
    recipes: { Breakfast: 'egg-muffins', Lunch: 'turkey-taco-bowl', Snack: 'yogurt-cinnamon', Dinner: 'sheet-pan-salmon' },
  },
  {
    id: 'strength-fuel',
    title: 'Strength Fuel',
    emoji: '💪',
    goals: ['build-muscle'],
    free: false,
    summary: 'More protein and carbs to help you recover and get stronger.',
    recipes: { Breakfast: 'protein-oats', Lunch: 'burrito-bowl', Snack: 'cottage-pineapple', Dinner: 'chicken-pasta' },
  },
  {
    id: 'energy-boost',
    title: 'Energy Boost',
    emoji: '⚡',
    goals: ['more-energy', 'get-active'],
    free: false,
    summary: 'Steady-energy meals with whole grains and healthy fats so you don’t crash at 3pm.',
    recipes: { Breakfast: 'chia-pudding', Lunch: 'quinoa-salad', Snack: 'trail-mix', Dinner: 'chicken-stir-fry' },
  },
  {
    id: 'bulk-fuel',
    title: 'Bulk Fuel',
    emoji: '🍚',
    goals: ['build-muscle'],
    free: false,
    summary: 'About 2,600 calories and 165g protein a day to help you gain size the clean way.',
    recipes: { Breakfast: 'bulk-pb-shake', Lunch: 'burrito-bowl', Snack: 'bulk-yogurt-bowl', Dinner: 'chicken-pasta' },
  },
  {
    id: 'daniel-fast',
    title: 'Daniel Fast',
    emoji: '🌾',
    goals: ['lose-weight', 'build-muscle', 'get-active', 'more-energy'],
    free: true,
    summary: 'Plant-based meals for the 21-day Daniel Fast: no meat, dairy, sugar, white flour or caffeine.',
    recipes: { Breakfast: 'df-apple-oats', Lunch: 'df-lentil-soup', Snack: 'df-veggies-hummus', Dinner: 'df-chickpea-curry' },
  },
];

export function mealPlanById(id: string) {
  return MEAL_PLANS.find((m) => m.id === id);
}

export function planRecipes(plan: MealPrepPlan) {
  return MEAL_SLOTS.map((slot) => recipeById(plan.recipes[slot])).filter((r): r is Recipe => !!r);
}

export function recommendMealPlans(goal: GoalId | undefined) {
  if (!goal) return MEAL_PLANS;
  return [...MEAL_PLANS].sort((a, b) => Number(b.goals.includes(goal)) - Number(a.goals.includes(goal)));
}
