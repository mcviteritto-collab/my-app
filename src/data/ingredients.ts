/**
 * Every recipe ingredient matched to one USDA FoodData Central (SR Legacy) food, with how many
 * grams one recipe unit weighs. Each gram weight is that food's own USDA household portion
 * (e.g. "1 cup = 81 g") unless `note` says where it came from instead; lb and oz are exact,
 * and tsp = tbsp ÷ 3, tbsp = cup ÷ 16 are kitchen-measure identities. Calories and macros are
 * then read per 100 g from src/data/usda-foods.json, so no recipe number is typed by hand.
 *
 * `fdcId: null` marks an ingredient that isn't in the USDA list. It is left out of the totals,
 * and the recipe screen says so.
 */
export type IngredientFood = {
  fdcId: number | null;
  /** Grams in one recipe unit, keyed by unit ('' = one whole item). */
  grams: Record<string, number>;
  /** Shown under the ingredient when the match needs explaining. */
  note?: string;
};

const LB = 453.59;
const OZ = 28.35;

export const INGREDIENT_FOODS: Record<string, IngredientFood> = {
  // Grains & starches
  'Rolled oats': { fdcId: 173904, grams: { cup: 81 } },
  'Steel-cut oats': { fdcId: 169705, grams: { cup: 156 }, note: 'Counted as USDA "Oats".' },
  'Brown rice (dry)': { fdcId: 169703, grams: { cup: 185 } },
  'White rice (dry)': { fdcId: 168877, grams: { cup: 185 } },
  'Quinoa (dry)': { fdcId: 168874, grams: { cup: 170 } },
  'Whole-wheat pasta (dry)': { fdcId: 169738, grams: { oz: OZ } },
  'Whole-wheat tortillas': { fdcId: 174081, grams: { '': 41 } },
  'Whole-wheat bread slices': { fdcId: 172688, grams: { '': 32 } },
  Bagels: { fdcId: 174899, grams: { '': 99 } },
  Breadcrumbs: { fdcId: 174928, grams: { tbsp: 108 / 16 } },
  Granola: { fdcId: 171646, grams: { cup: 122 }, note: 'USDA homemade granola. Store brands vary, so check your label.' },
  'Sweet potatoes': { fdcId: 168482, grams: { '': 130 }, note: 'One 5-inch sweet potato.' },
  'Red potatoes': { fdcId: 170029, grams: { cup: 150 }, note: 'Baby red potatoes work too.' },
  'Brown lentils (dry)': { fdcId: 172420, grams: { cup: 192 } },

  // Meat, fish & eggs (raw weights)
  'Chicken breast': { fdcId: 171077, grams: { lb: LB }, note: 'Raw weight, skinless and boneless.' },
  'Chicken thighs (boneless)': { fdcId: 173627, grams: { lb: LB }, note: 'Raw weight, skinless.' },
  'Ground turkey (93% lean)': { fdcId: 172850, grams: { lb: LB } },
  'Lean ground beef (90% lean)': { fdcId: 174030, grams: { lb: LB } },
  'Flank steak': { fdcId: 168609, grams: { lb: LB }, note: 'Lean, trimmed, raw weight. Sirloin works too.' },
  'Salmon fillet': { fdcId: 175167, grams: { oz: OZ }, note: 'Atlantic salmon, farmed, raw weight.' },
  'Canned tuna (in water)': { fdcId: 173709, grams: { oz: OZ }, note: 'Light tuna, drained.' },
  'Shrimp (raw, peeled)': { fdcId: 175179, grams: { oz: OZ } },
  'Pork tenderloin': { fdcId: 168249, grams: { lb: LB }, note: 'Lean, raw weight.' },
  'Turkey breakfast sausage links': { fdcId: 174600, grams: { '': 28 } },
  'Sliced turkey breast': { fdcId: 174572, grams: { oz: OZ }, note: 'Low-salt deli turkey.' },
  Eggs: { fdcId: 171287, grams: { '': 50 }, note: 'Large eggs.' },
  'Egg whites': { fdcId: 172183, grams: { cup: 243 } },

  // Dairy & plant milks
  '2% milk': { fdcId: 171267, grams: { cup: 244 }, note: 'Counted as 2% milk. Other milks change the numbers.' },
  'Unsweetened almond milk': { fdcId: 174832, grams: { cup: 262 } },
  'Plain nonfat Greek yogurt': {
    fdcId: 170894,
    grams: { cup: 245 },
    note: 'Cup weight from USDA plain yogurt (1 cup = 245 g).',
  },
  'Low-fat (2%) cottage cheese': { fdcId: 172182, grams: { cup: 226 } },
  'Shredded cheddar': { fdcId: 173414, grams: { tbsp: 113 / 16 } },
  'Shredded mozzarella (part-skim)': { fdcId: 171244, grams: { tbsp: 113 / 16, cup: 113 } },
  Feta: { fdcId: 173420, grams: { tbsp: 150 / 16 } },
  'American cheese slices': { fdcId: 171290, grams: { '': 21 } },
  'String cheese': { fdcId: 170847, grams: { '': 28.4 }, note: 'Part-skim mozzarella, 1 oz stick.' },
  Butter: { fdcId: 173410, grams: { tbsp: 14.2 } },
  'Whey protein powder': {
    fdcId: 173180,
    grams: { scoop: 32 },
    note: 'USDA whey powder, ⅓ cup (32 g). Brands differ a lot, so check your label.',
  },

  // Beans, nuts & seeds
  'Black beans (canned, rinsed)': { fdcId: 173735, grams: { cup: 172 }, note: 'Counted as USDA cooked black beans.' },
  'Kidney beans (canned, rinsed)': { fdcId: 175243, grams: { cup: 158 } },
  'Chickpeas (canned, rinsed)': { fdcId: 173801, grams: { cup: 152 } },
  'Firm tofu': { fdcId: 172475, grams: { oz: OZ } },
  'Frozen edamame': { fdcId: 168410, grams: { cup: 118 } },
  'Peanut butter': { fdcId: 174266, grams: { tbsp: 16 } },
  'Raw almonds': { fdcId: 170567, grams: { oz: 28.4 } },
  Walnuts: { fdcId: 170187, grams: { tbsp: 117 / 16 } },
  'Chia seeds': { fdcId: 170554, grams: { oz: 28.4 } },
  'Ground flaxseed': { fdcId: 169414, grams: { tbsp: 7 } },
  'Pumpkin seeds': { fdcId: 170556, grams: { oz: 28.4 } },
  'Trail mix': { fdcId: 167561, grams: { cup: 150 } },
  Hummus: { fdcId: 174289, grams: { tbsp: 15, cup: 246 } },

  // Fruit
  Banana: { fdcId: 173944, grams: { '': 118 }, note: 'Medium banana.' },
  Apples: { fdcId: 171688, grams: { '': 182 }, note: 'Medium apple.' },
  Oranges: { fdcId: 169097, grams: { '': 131 } },
  'Frozen blueberries': { fdcId: 173950, grams: { cup: 155 } },
  'Frozen strawberries': { fdcId: 168173, grams: { cup: 149 } },
  'Mango chunks (fresh or frozen)': { fdcId: 169910, grams: { cup: 165 }, note: 'Counted as fresh mango.' },
  'Pineapple chunks': { fdcId: 169124, grams: { cup: 165 } },
  Grapes: { fdcId: 174683, grams: { cup: 151 } },
  Avocado: { fdcId: 171705, grams: { '': 201 } },
  'Lemon (juice)': { fdcId: 167747, grams: { '': 48 }, note: 'Juice of one lemon.' },
  'Lime (juice)': { fdcId: 168156, grams: { '': 44 }, note: 'Juice of one lime.' },

  // Vegetables
  'Baby spinach': { fdcId: 168462, grams: { cup: 30 } },
  Kale: { fdcId: 168421, grams: { cup: 21 } },
  Broccoli: { fdcId: 170379, grams: { cup: 91 } },
  'Bell pepper': { fdcId: 170108, grams: { '': 119 }, note: 'Medium pepper.' },
  Onion: { fdcId: 170000, grams: { '': 110 }, note: 'Medium onion.' },
  'Garlic cloves': { fdcId: 169230, grams: { '': 3 } },
  Cucumber: { fdcId: 168409, grams: { '': 301 } },
  'Cherry tomatoes': { fdcId: 170457, grams: { cup: 149 } },
  'Romaine lettuce': { fdcId: 169247, grams: { cup: 47 } },
  Zucchini: { fdcId: 169291, grams: { '': 196 }, note: 'Medium zucchini.' },
  'Green beans': { fdcId: 169961, grams: { cup: 100 } },
  Asparagus: { fdcId: 168389, grams: { cup: 134 } },
  Carrots: { fdcId: 170393, grams: { '': 61 }, note: 'Medium carrot.' },
  'Baby carrots': { fdcId: 168568, grams: { '': 10 } },
  'Frozen corn': { fdcId: 168398, grams: { cup: 136 } },
  'Frozen stir-fry veggies': { fdcId: 170471, grams: { oz: OZ }, note: 'Counted as USDA frozen mixed vegetables.' },
  'Diced tomatoes (canned)': { fdcId: 170051, grams: { cup: 240 } },

  // Pantry
  'Olive oil': { fdcId: 171413, grams: { tsp: 4.5, tbsp: 13.5 } },
  Honey: { fdcId: 169640, grams: { tsp: 7, tbsp: 21 } },
  'Maple syrup': { fdcId: 169661, grams: { tsp: 20 / 3, tbsp: 20 } },
  Jam: { fdcId: 169641, grams: { tbsp: 20 } },
  Salsa: { fdcId: 174524, grams: { tbsp: 18, cup: 259 } },
  'Marinara sauce': { fdcId: 171192, grams: { cup: 264 } },
  'Teriyaki sauce': { fdcId: 171167, grams: { tbsp: 18 } },
  'Soy sauce': { fdcId: 174277, grams: { tbsp: 16 } },
  'Vegetable broth': { fdcId: 171583, grams: { cup: 221 } },
  'Coconut milk (canned)': { fdcId: 170173, grams: { tbsp: 15 } },
  'Taco seasoning': { fdcId: 172243, grams: { tsp: 5.7 / 2 } },
  'Chili seasoning': { fdcId: 173476, grams: { tsp: 9 / 4 } },
  'Chili powder': { fdcId: 171319, grams: { tsp: 2.7 } },
  'Curry powder': { fdcId: 170924, grams: { tsp: 2 } },
  'Ground cumin': { fdcId: 170923, grams: { tsp: 2.1 } },
  Cinnamon: { fdcId: 171320, grams: { tsp: 2.6 } },
  'Smoked paprika': { fdcId: 171329, grams: { tsp: 2.3 } },
  'Coconut aminos (soy sauce swap)': { fdcId: null, grams: {}, note: 'Not in the USDA list, so not counted (about 1 tbsp a serving).' },
};
