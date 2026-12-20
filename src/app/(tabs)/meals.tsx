import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Choice, Disclaimer, Eyebrow, Heading, Screen, Segments } from '@/components/kit';
import { BulkTargetsCard } from '@/components/bulk-cards';
import { DailyTracker } from '@/components/daily-tracking';
import { DanielFastCard } from '@/components/daniel-fast-card';
import { FoodLogCard } from '@/components/food-log-card';
import { PlanCard } from '@/components/plan-card';
import { RecipeBook, type RecipeFor } from '@/components/recipe-book';
import { ThemedText } from '@/components/themed-text';
import { VerseCard } from '@/components/verse-card';
import { CardRadius, PressedOpacity, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { DANIEL_FAST_PLAN_ID } from '@/data/daniel-fast';
import { VERSES } from '@/data/faith';
import { MEAL_SLOTS, mealPlanById, recipeById, recommendMealPlans, type MealPrepPlan } from '@/data/meals';
import type { MealPrep } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import {
  canUseWeek,
  currentPlanWeek,
  groceryList,
  prepStepKey,
  totals,
  weekDates,
  weekRecipes,
} from '@/lib/grocery';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

const DAY_OPTIONS: MealPrep['days'][] = [3, 5, 7];
const MEAL_VERSE = VERSES.find((v) => v.ref === '1 Corinthians 10:31') ?? VERSES[0];
const BULK_PLAN_ID = 'bulk-fuel';

// 'calories' keeps its old id so existing links still open the tracker.
type Section = 'prep' | 'recipes' | 'calories' | 'fast';
const SECTIONS: { id: Section; label: string; title: string; subtitle: string }[] = [
  { id: 'prep', label: 'Meal Prep', title: 'Meal prep', subtitle: 'Cook once, eat well all week.' },
  { id: 'recipes', label: 'Recipes', title: 'Recipe book', subtitle: 'Every recipe, with real USDA macros.' },
  { id: 'calories', label: 'Tracker', title: 'Daily tracker', subtitle: 'Water, steps and food. Real USDA numbers.' },
  { id: 'fast', label: 'Daniel Fast', title: 'Daniel Fast', subtitle: '21 days of plant-based food and prayer.' },
];

/**
 * The Meals tab has four sections; links can open one directly with ?section=recipes,
 * ?section=calories (the tracker) or ?section=fast. The recipe book also takes ?for=her or ?for=him.
 */
export default function Meals() {
  useMarkInteractive();
  const params = useLocalSearchParams<{ section?: string; for?: string }>();
  const section = SECTIONS.find((s) => s.id === params.section) ?? SECTIONS[0];
  const recipeFor: RecipeFor = params.for === 'her' || params.for === 'him' ? params.for : 'all';

  return (
    <Screen tabs>
      <Heading title={section.title} subtitle={section.subtitle} />
      <Segments options={SECTIONS} value={section.id} onChange={(id) => router.setParams({ section: id })} />
      {section.id === 'prep' && <MealPrepSection />}
      {section.id === 'recipes' && <RecipeBook key={recipeFor} initialFor={recipeFor} />}
      {section.id === 'calories' && (
        <>
          <DailyTracker />
          <FoodLogCard />
        </>
      )}
      {section.id === 'fast' && <DanielFastSection />}
      <Disclaimer />
    </Screen>
  );
}

function MealPrepSection() {
  const { profile, setPrepDays, applyMealPlan } = useSession();
  const theme = useTheme();
  const mp = profile.mealPrep;
  const activePlan = mp.planId ? mealPlanById(mp.planId) : undefined;
  const nowWeek = activePlan ? currentPlanWeek(activePlan, profile) : null;
  const dates = activePlan && mp.planWeek ? weekDates(activePlan, mp.planWeek, profile) : null;
  // The plan moved on to a new weekly menu (every Monday) since this menu was loaded.
  const newWeek = activePlan && nowWeek && mp.planWeek !== nowWeek ? nowWeek : null;
  const chosen = weekRecipes(mp);
  const sum = totals(chosen);
  const groceryCount = groceryList(mp).reduce((n, g) => n + g.items.length, 0);
  const stepCount = chosen.reduce((n, r) => n + r.steps.length, 0);
  const stepsDone = chosen.reduce(
    (n, r) => n + r.steps.filter((_, i) => mp.prepDone.includes(prepStepKey(r.id, i))).length,
    0
  );
  const bulkPlan = mealPlanById(BULK_PLAN_ID);
  // Bulk and Daniel Fast plans live in their own groups, so they're left out of the main list.
  const sex = profile.body?.sex ?? null;
  const plans = recommendMealPlans(profile.answers?.goal, sex).filter(
    (p) => p.id !== BULK_PLAN_ID && p.id !== DANIEL_FAST_PLAN_ID
  );
  // Grouped as Everyone, For women and For men, with the member's own group before the other.
  const groups: { title: string; plans: MealPrepPlan[] }[] = [
    { title: 'Ready-made plans', plans: plans.filter((p) => !p.forWho) },
    { title: '🌸 Made for women', plans: plans.filter((p) => p.forWho === 'her') },
    { title: '💪 Made for men', plans: plans.filter((p) => p.forWho === 'him') },
  ];
  if (sex === 'male') groups.splice(1, 2, groups[2], groups[1]);

  return (
    <>
      <VerseCard verse={MEAL_VERSE} label="At the table" />

      <Card>
        <Eyebrow>🗓️ Meal prep this week</Eyebrow>
        {activePlan && mp.planWeek && (
          <ThemedText type="smallBold" style={{ color: theme.accent }}>
            {activePlan.emoji} {activePlan.title} · Week {mp.planWeek} of {activePlan.weeks.length}
            {dates ? ` (${dates})` : ''}
          </ThemedText>
        )}
        {activePlan && newWeek && (
          <View style={[styles.newWeek, { backgroundColor: theme.accentSoft }]}>
            <ThemedText type="smallBold">🆕 It’s Week {newWeek}! Time for a new menu and grocery list.</ThemedText>
            {canUseWeek(activePlan, newWeek, profile) ? (
              <Button title={`Load Week ${newWeek}`} onPress={() => applyMealPlan(activePlan.id, newWeek)} />
            ) : (
              <Button title={`Week ${newWeek} is in Plus 🔒`} variant="secondary" onPress={() => router.push('/plans')} />
            )}
          </View>
        )}
        <ThemedText type="small" themeColor="textSecondary">
          Pick one recipe per meal. You’ll cook it in one go and eat it for:
        </ThemedText>
        <View style={styles.days}>
          {DAY_OPTIONS.map((d) => (
            <View key={d} style={styles.flex}>
              <Choice label={`${d} days`} selected={mp.days === d} onPress={() => setPrepDays(d)} />
            </View>
          ))}
        </View>

        {MEAL_SLOTS.map((slot) => {
          const recipe = recipeById(mp.week[slot]);
          return (
            <Pressable
              key={slot}
              onPress={() => router.push({ pathname: '/meal-prep/choose', params: { slot } })}
              style={({ pressed }) => [styles.slot, { borderColor: theme.border }, pressed && styles.pressed]}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.slotLabel}>
                {slot}
              </ThemedText>
              <ThemedText type="smallBold" style={styles.flex} themeColor={recipe ? 'text' : 'textSecondary'}>
                {recipe ? `${recipe.emoji} ${recipe.name}` : '+ Choose a recipe'}
              </ThemedText>
              <ThemedText themeColor="textSecondary">›</ThemedText>
            </Pressable>
          );
        })}

        {chosen.length > 0 ? (
          <>
            <ThemedText type="small" themeColor="textSecondary">
              Per day: ~{sum.calories} cal · {sum.protein}g protein · {sum.carbs}g carbs · {sum.fat}g fat · Prep
              time ~{sum.minutes} min total
            </ThemedText>
            <Button
              title={`🛒 ${activePlan && mp.planWeek ? `Week ${mp.planWeek} grocery list` : 'Grocery list'} (${groceryCount} items)`}
              onPress={() => router.push('/meal-prep/groceries')}
            />
            <Button
              title={stepsDone ? `👩‍🍳 Continue prep (${stepsDone}/${stepCount})` : '👩‍🍳 Start prep day'}
              variant="secondary"
              onPress={() => router.push('/meal-prep/cook')}
            />
            {activePlan && (
              <Button
                title={`📅 See all ${activePlan.weeks.length} weeks of ${activePlan.title}`}
                variant="ghost"
                onPress={() => router.push({ pathname: '/meal/[id]', params: { id: activePlan.id } })}
              />
            )}
          </>
        ) : (
          <ThemedText type="small" themeColor="textSecondary">
            Tip: not sure what to pick? Use a ready-made plan below. It fills your whole week in one tap.
          </ThemedText>
        )}
        {mp.lastPrepDate && (
          <ThemedText type="small" themeColor="textSecondary">
            ✅ Last prep day: {new Date(mp.lastPrepDate).toLocaleDateString()}
          </ThemedText>
        )}
      </Card>

      {groups.map((g) =>
        g.plans.length ? (
          <View key={g.title} style={styles.group}>
            <Eyebrow>{g.title}</Eyebrow>
            {g.plans.map((p) => (
              <PlanCard key={p.id} plan={p} />
            ))}
          </View>
        ) : null
      )}
      <Button title="🌸 Women’s fitness: training, plans and nutrition" variant="secondary" onPress={() => router.push('/women')} />

      {bulkPlan && (
        <>
          <Eyebrow>💪 Made for bulking</Eyebrow>
          <BulkTargetsCard />
          <PlanCard plan={bulkPlan} />
        </>
      )}
    </>
  );
}

function DanielFastSection() {
  const plan = mealPlanById(DANIEL_FAST_PLAN_ID);
  return (
    <>
      <DanielFastCard />
      {plan && (
        <>
          <Eyebrow>Fast-friendly meal plan</Eyebrow>
          <PlanCard plan={plan} />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  days: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  slotLabel: { width: 76 },
  newWeek: { borderRadius: CardRadius, padding: Spacing.three, gap: Spacing.two },
  pressed: { opacity: PressedOpacity },
  group: { gap: Spacing.three },
});
