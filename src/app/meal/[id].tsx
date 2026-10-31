import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Disclaimer, Heading, PressableCard, Screen } from '@/components/kit';
import { LockedCard } from '@/components/locked-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { mealPlanById, planRecipes } from '@/data/meals';
import { totals } from '@/lib/grocery';
import { canUse } from '@/lib/progress';

export default function MealPlanDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, applyMealPlan } = useSession();
  const plan = mealPlanById(id);

  if (!plan) {
    return (
      <Screen>
        <Heading title="Meal plan not found" />
        <Button title="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const locked = !canUse(plan, profile);
  const recipes = planRecipes(plan);
  const t = totals(recipes);
  const inUse = recipes.every((r) => profile.mealPrep.week[r.slot] === r.id);

  return (
    <Screen>
      <Heading title={`${plan.emoji} ${plan.title}`} subtitle={plan.summary} />
      <ThemedText type="small" themeColor="textSecondary">
        ~{t.calories} cal · {t.protein}g protein per day · about {t.minutes} min of prep
      </ThemedText>

      {locked ? (
        <LockedCard what="meal plan" />
      ) : (
        <>
          {recipes.map((r) => (
            <PressableCard key={r.id} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r.id } })}>
              <View style={styles.row}>
                <ThemedText style={styles.emoji}>{r.emoji}</ThemedText>
                <View style={styles.flex}>
                  <ThemedText type="small" themeColor="textSecondary">
                    {r.slot}
                  </ThemedText>
                  <ThemedText type="smallBold" style={styles.name}>
                    {r.name}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {r.calories} cal · {r.protein}g protein · {r.minutes} min
                  </ThemedText>
                </View>
                <ThemedText themeColor="textSecondary">›</ThemedText>
              </View>
            </PressableCard>
          ))}

          {inUse ? (
            <Card>
              <ThemedText type="smallBold">✅ This is your plan this week</ThemedText>
              <Button title="Open grocery list" onPress={() => router.push('/meal-prep/groceries')} />
            </Card>
          ) : (
            <Button
              title="Use this plan for my week"
              onPress={() => {
                applyMealPlan(plan.id);
                router.back();
              }}
            />
          )}
        </>
      )}
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  emoji: { fontSize: 32, lineHeight: 40 },
  flex: { flex: 1 },
  name: { fontSize: 16 },
});
