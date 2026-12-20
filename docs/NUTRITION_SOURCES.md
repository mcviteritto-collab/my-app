# Nutrition and training sources

Every nutrition and training number in Faith for Fitness comes from the sources below. The app shows the same list on the "About our nutrition" screen (src/data/nutrition-sources.ts); keep the two in step.

## Recipes

Every recipe lists its ingredients by amount. The app turns each one into grams and looks it up in the USDA FoodData Central data, then adds them up. Nobody typed in a calorie number by hand, and the numbers aren’t made up by AI. Open any recipe and tap “See the numbers for each ingredient” to check them.

## Your daily targets

Your maintenance calories come from the National Academies’ 2023 equations. To lose weight we take off about 500 calories, never going below 1,200 a day for women or 1,500 for men. To bulk we add about 10%. Protein is set per kilogram of body weight from the ISSN and the Dietary Guidelines, fat at about 30% of calories, and the rest is carbs.

## Weekly menus

Each meal plan has 8 different weekly menus and moves to the next one every Monday, so you aren’t eating the same food every week. Plans marked For women or For men are built around the calorie ranges for that group.

## Water and steps

Your water goal starts at the National Academies’ amount from drinks: about 2.2 liters (74 oz) a day for women and 3.0 liters (101 oz) for men. Drink more when you sweat or it’s hot. Steps and walking distance come from Apple Health or Health Connect, and the step goal starts at 8,000. Water and steps stay on your phone.

## What we can’t do

Brands and portion sizes differ, so treat the numbers as close estimates. The app doesn’t set targets for anyone under 19, or for anyone pregnant or breastfeeding. These plans weren’t written by a registered dietitian. If you have a health condition, talk to your doctor or a registered dietitian before changing how you eat.

## Sources

- **FoodData Central (SR Legacy)**, U.S. Department of Agriculture, Agricultural Research Service. The calories, protein, carbs and fat of every food you log and every recipe ingredient. Each recipe adds up its ingredients by weight from this data. https://fdc.nal.usda.gov/
- **Dietary Reference Intakes for Energy (2023)**, National Academies of Sciences, Engineering, and Medicine. The equations for how many calories your body uses in a day (your maintenance calories), from your sex, age, height, weight and how active you are. https://nap.nationalacademies.org/catalog/26818
- **Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids (2005)**, Institute of Medicine (now the National Academies). The healthy ranges for how your calories split between carbs (45–65%), fat (20–35%) and protein (10–35%), and the 130 g a day of carbs adults need. https://nap.nationalacademies.org/catalog/10490
- **Guideline for the Management of Overweight and Obesity in Adults (2013)**, American Heart Association, American College of Cardiology and The Obesity Society. Weight-loss targets: about 500 calories a day under maintenance, and never below 1,200 a day for women or 1,500 a day for men. https://pubmed.ncbi.nlm.nih.gov/24222017/
- **Position Stand: Protein and Exercise (2017)**, International Society of Sports Nutrition. Protein for people who train: 1.4–2.0 g per kg of body weight a day, spread over meals of about 20–40 g. https://pubmed.ncbi.nlm.nih.gov/28642676/
- **Dietary Guidelines for Americans, 2025–2030**, U.S. Departments of Agriculture and Health and Human Services. Everyday eating patterns and the protein level the app uses when you only want to keep your weight. https://www.dietaryguidelines.gov/
- **Nutrition Recommendations for Bodybuilders in the Off-Season (2019)**, Iraki and others, Sports journal. Bulking: about 10–20% more calories than maintenance, aiming to gain about 0.25–0.5% of your body weight a week. https://pubmed.ncbi.nlm.nih.gov/31247944/
- **Progression Models in Resistance Training for Healthy Adults (2009)**, American College of Sports Medicine. Progressive overload: add about 2–10% weight once you can do 1–2 more reps than the target, for women and men alike. Beginners: 8–12 reps, 2–3 days a week. https://pubmed.ncbi.nlm.nih.gov/19204579/
- **Iron: Fact Sheet for Health Professionals**, National Institutes of Health, Office of Dietary Supplements. How much iron women and men need, and foods that have it. https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/
- **Calcium: Fact Sheet for Health Professionals**, National Institutes of Health, Office of Dietary Supplements. How much calcium women and men need at each age, and foods that have it. https://ods.od.nih.gov/factsheets/Calcium-HealthProfessional/
- **Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate (2005)**, Institute of Medicine (now the National Academies). The suggested daily water goal. Women need about 2.7 liters of water a day and men about 3.7 liters, with about 80% from drinks, so the goal is about 2.2 liters (women) or 3.0 liters (men) from drinks. https://nap.nationalacademies.org/catalog/10925
- **Daily Steps and All-Cause Mortality: a Meta-Analysis of 15 International Cohorts (2022)**, Paluch and others, The Lancet Public Health. The 8,000 starting step goal. The benefit leveled off at about 6,000–8,000 steps a day for adults 60 and over, and 8,000–10,000 for younger adults. https://pubmed.ncbi.nlm.nih.gov/35247352/

## Checking the data

Run `npx tsx scripts/check-nutrition.ts` before a release. It checks that every recipe ingredient maps to a USDA food, that meal plans rotate without repeats, and that women's and men's plans stay above the 1,200 and 1,500 calorie floors.

## Review

These plans and recipes were not written or reviewed by a registered dietitian. Having one review them before launch is recommended.

