import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Choice, Disclaimer, Eyebrow, Heading, HeroCard, Screen } from '@/components/kit';
import { BulkTargetsCard } from '@/components/bulk-cards';
import { DanielFastCard } from '@/components/daniel-fast-card';
import { FoodLogCard } from '@/components/food-log-card';
import { ThemedText } from '@/components/themed-text';
import { VerseCard } from '@/components/verse-card';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { VERSES } from '@/data/faith';
import { MEAL_SLOTS, planRecipes, recipeById, recommendMealPlans } from '@/data/meals';
import type { MealPrep } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { groceryList, prepStepKey, totals, weekRecipes } from '@/lib/grocery';
import { canUse } from '@/lib/progress';

const DAY_OPTIONS: MealPrep['days'][] = [3, 5, 7];
const MEAL_VERSE = VERSES.find((v) => v.ref === '1 Corinthians 10:31') ?? VERSES[0];

export default function Meals() {
  const { profile, setPrepDays } = useSession();
  const theme = useTheme();
  const goal = profile.answers?.goal;
  const mp = profile.mealPrep;
  const chosen = weekRecipes(mp);
  const sum = totals(chosen);
  const groceryCount = groceryList(mp).reduce((n, g) => n + g.items.length, 0);
  const stepCount = chosen.reduce((n, r) => n + r.steps.length, 0);
  const stepsDone = chosen.reduce(
    (n, r) => n + r.steps.filter((_, i) => mp.prepDone.includes(prepStepKey(r.id, i))).length,
    0
  );

  return (
    <Screen tabs>
      <Heading title="Meal prep" subtitle="Cook once, eat well all week." />
      <VerseCard verse={MEAL_VERSE} label="✝️ At the table" />
      <FoodLogCard />
      <BulkTargetsCard />
      <DanielFastCard />

      <Card>
        <Eyebrow>🗓️ My week</Eyebrow>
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
              Per day: ~{sum.calories} cal · {sum.protein}g protein · Prep time ~{sum.minutes} min total
            </ThemedText>
            <Button title={`🛒 Grocery list (${groceryCount} items)`} onPress={() => router.push('/meal-prep/groceries')} />
            <Button
              title={stepsDone ? `👩‍🍳 Continue prep (${stepsDone}/${stepCount})` : '👩‍🍳 Start prep day'}
              variant="secondary"
              onPress={() => router.push('/meal-prep/cook')}
            />
          </>
        ) : (
          <ThemedText type="small" themeColor="textSecondary">
            Tip: not sure what to pick? Use a ready-made plan below — it fills your whole week in one tap.
          </ThemedText>
        )}
        {mp.lastPrepDate && (
          <ThemedText type="small" themeColor="textSecondary">
            ✅ Last prep day: {new Date(mp.lastPrepDate).toLocaleDateString()}
          </ThemedText>
        )}
      </Card>

      <Eyebrow>Ready-made plans</Eyebrow>
      {recommendMealPlans(goal).map((p) => {
        const locked = !canUse(p, profile);
        const t = totals(planRecipes(p));
        return (
          <HeroCard
            key={p.id}
            goal={p.goals[0]}
            emoji={p.emoji}
            eyebrow={`~${t.calories} cal · ${t.protein}g protein${locked ? ' · 🔒 Plus' : ''}`}
            title={p.title}
            meta={p.summary}
            onPress={() => router.push({ pathname: '/meal/[id]', params: { id: p.id } })}>
            {goal && p.goals.includes(goal) && <Badge>⭐ Fits your goal</Badge>}
          </HeroCard>
        );
      })}

      <Disclaimer />
    </Screen>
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
  pressed: { opacity: 0.6 },
});
