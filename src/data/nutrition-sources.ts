/**
 * Where every nutrition and training number in the app comes from.
 * Shown in the app on "About our nutrition" and listed in docs/NUTRITION_SOURCES.md.
 * Keep this list and that file in step when a source changes.
 */
export type NutritionSource = {
  id: string;
  title: string;
  /** Who published it, and the year. */
  by: string;
  /** What the app uses it for, in plain words. */
  usedFor: string;
  url: string;
};

export const NUTRITION_SOURCES: NutritionSource[] = [
  {
    id: 'usda-fdc',
    title: 'FoodData Central (SR Legacy)',
    by: 'U.S. Department of Agriculture, Agricultural Research Service',
    usedFor:
      'The calories, protein, carbs and fat of every food you log and every recipe ingredient. Each recipe adds up its ingredients by weight from this data.',
    url: 'https://fdc.nal.usda.gov/',
  },
  {
    id: 'dri-energy',
    title: 'Dietary Reference Intakes for Energy (2023)',
    by: 'National Academies of Sciences, Engineering, and Medicine',
    usedFor:
      'The equations for how many calories your body uses in a day (your maintenance calories), from your sex, age, height, weight and how active you are.',
    url: 'https://nap.nationalacademies.org/catalog/26818',
  },
  {
    id: 'dri-macros',
    title: 'Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids (2005)',
    by: 'Institute of Medicine (now the National Academies)',
    usedFor:
      'The healthy ranges for how your calories split between carbs (45–65%), fat (20–35%) and protein (10–35%), and the 130 g a day of carbs adults need.',
    url: 'https://nap.nationalacademies.org/catalog/10490',
  },
  {
    id: 'aha-obesity',
    title: 'Guideline for the Management of Overweight and Obesity in Adults (2013)',
    by: 'American Heart Association, American College of Cardiology and The Obesity Society',
    usedFor:
      'Weight-loss targets: about 500 calories a day under maintenance, and never below 1,200 a day for women or 1,500 a day for men.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/24222017/',
  },
  {
    id: 'issn-protein',
    title: 'Position Stand: Protein and Exercise (2017)',
    by: 'International Society of Sports Nutrition',
    usedFor: 'Protein for people who train: 1.4–2.0 g per kg of body weight a day, spread over meals of about 20–40 g.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/',
  },
  {
    id: 'dga',
    title: 'Dietary Guidelines for Americans, 2025–2030',
    by: 'U.S. Departments of Agriculture and Health and Human Services',
    usedFor: 'Everyday eating patterns and the protein level the app uses when you only want to keep your weight.',
    url: 'https://www.dietaryguidelines.gov/',
  },
  {
    id: 'iraki-bulk',
    title: 'Nutrition Recommendations for Bodybuilders in the Off-Season (2019)',
    by: 'Iraki and others, Sports journal',
    usedFor: 'Bulking: about 10–20% more calories than maintenance, aiming to gain about 0.25–0.5% of your body weight a week.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/31247944/',
  },
  {
    id: 'acsm-progression',
    title: 'Progression Models in Resistance Training for Healthy Adults (2009)',
    by: 'American College of Sports Medicine',
    usedFor:
      'Progressive overload: add about 2–10% weight once you can do 1–2 more reps than the target, for women and men alike. Beginners: 8–12 reps, 2–3 days a week.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/19204579/',
  },
  {
    id: 'ods-iron',
    title: 'Iron: Fact Sheet for Health Professionals',
    by: 'National Institutes of Health, Office of Dietary Supplements',
    usedFor: 'How much iron women and men need, and foods that have it.',
    url: 'https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/',
  },
  {
    id: 'ods-calcium',
    title: 'Calcium: Fact Sheet for Health Professionals',
    by: 'National Institutes of Health, Office of Dietary Supplements',
    usedFor: 'How much calcium women and men need at each age, and foods that have it.',
    url: 'https://ods.od.nih.gov/factsheets/Calcium-HealthProfessional/',
  },
  {
    id: 'dri-water',
    title: 'Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate (2005)',
    by: 'Institute of Medicine (now the National Academies)',
    usedFor:
      'The suggested daily water goal. Women need about 2.7 liters of water a day and men about 3.7 liters, with about 80% from drinks, so the goal is about 2.2 liters (women) or 3.0 liters (men) from drinks.',
    url: 'https://nap.nationalacademies.org/catalog/10925',
  },
  {
    id: 'steps-mortality',
    title: 'Daily Steps and All-Cause Mortality: a Meta-Analysis of 15 International Cohorts (2022)',
    by: 'Paluch and others, The Lancet Public Health',
    usedFor:
      'The 8,000 starting step goal. The benefit leveled off at about 6,000–8,000 steps a day for adults 60 and over, and 8,000–10,000 for younger adults.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/35247352/',
  },
];

/** How the numbers are worked out, in plain words, for the "About our nutrition" screen. */
export const HOW_WE_COUNT: { title: string; body: string }[] = [
  {
    title: 'Recipes',
    body:
      'Every recipe lists its ingredients by amount. The app turns each one into grams and looks it up in the USDA FoodData Central data, then adds them up. Nobody typed in a calorie number by hand, and the numbers aren’t made up by AI. Open any recipe and tap “See the numbers for each ingredient” to check them.',
  },
  {
    title: 'Your daily targets',
    body:
      'Your maintenance calories come from the National Academies’ 2023 equations. To lose weight we take off about 500 calories, never going below 1,200 a day for women or 1,500 for men. To bulk we add about 10%. Protein is set per kilogram of body weight from the ISSN and the Dietary Guidelines, fat at about 30% of calories, and the rest is carbs.',
  },
  {
    title: 'Weekly menus',
    body:
      'Each meal plan has 8 different weekly menus and moves to the next one every Monday, so you aren’t eating the same food every week. Plans marked For women or For men are built around the calorie ranges for that group.',
  },
  {
    title: 'Water and steps',
    body:
      'Your water goal starts at the National Academies’ amount from drinks: about 2.2 liters (74 oz) a day for women and 3.0 liters (101 oz) for men. Drink more when you sweat or it’s hot. Steps and walking distance come from Apple Health or Health Connect, and the step goal starts at 8,000. Water and steps stay on your phone.',
  },
  {
    title: 'What we can’t do',
    body:
      'Brands and portion sizes differ, so treat the numbers as close estimates. The app doesn’t set targets for anyone under 19, or for anyone pregnant or breastfeeding. These plans weren’t written by a registered dietitian. If you have a health condition, talk to your doctor or a registered dietitian before changing how you eat.',
  },
];
