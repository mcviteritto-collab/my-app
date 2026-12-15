import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Disclaimer, Eyebrow, Heading, PressableCard, Screen } from '@/components/kit';
import { LockedCard } from '@/components/locked-card';
import { ThemedText } from '@/components/themed-text';
import { WeekTabs } from '@/components/week-tabs';
import { Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { mealPlanById, planRecipes } from '@/data/meals';
import { canUseWeek, currentPlanWeek, totals, weekDates } from '@/lib/grocery';
import { canUse } from '@/lib/progress';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function MealPlanDetail() {
  useMarkInteractive();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, applyMealPlan } = useSession();
  const plan = mealPlanById(id);
  const usingThisPlan = !!plan && profile.mealPrep.planId === plan.id;
  // Open on the week you're eating, or this week of the month.
  const [shown, setShown] = useState(() =>
    plan ? (usingThisPlan && profile.mealPrep.planWeek) || currentPlanWeek(plan, profile) : 1
  );

  if (!plan) {
    return (
      <Screen>
        <Heading title="Meal plan not found" />
        <Button title="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const recipes = planRecipes(plan, shown);
  const t = totals(recipes);
  const dates = weekDates(plan, shown, profile);
  const nowWeek = currentPlanWeek(plan, profile);
  const inUse = usingThisPlan && profile.mealPrep.planWeek === shown;
  const locked = !canUse(plan, profile) || !canUseWeek(plan, shown, profile);

  return (
    <Screen>
      <Heading title={`${plan.emoji} ${plan.title}`} subtitle={plan.summary} />
      <ThemedText type="small" themeColor="textSecondary">
        {plan.weeks.length} different weekly menus, each with its own grocery list.
      </ThemedText>

      <WeekTabs count={plan.weeks.length} value={shown} onChange={setShown} />
      <Eyebrow>
        Week {shown}
        {dates ? ` · ${dates}` : ''}
        {shown === nowWeek ? ' · This week' : ''}
      </Eyebrow>
      <ThemedText type="small" themeColor="textSecondary">
        ~{t.calories} cal · {t.protein}g protein per day · about {t.minutes} min of prep
      </ThemedText>

      {locked ? (
        <LockedCard what={canUse(plan, profile) ? 'week’s menu' : 'meal plan'} />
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
                  <ThemedText type="rowTitle">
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
              <ThemedText type="cardTitle">✅ This is your meal prep right now</ThemedText>
              <Button title={`Open Week ${shown} grocery list`} onPress={() => router.push('/meal-prep/groceries')} />
            </Card>
          ) : (
            <Button
              title={`Use Week ${shown} for my meal prep`}
              onPress={() => {
                applyMealPlan(plan.id, shown);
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
  emoji: Type.rowEmoji,
  flex: { flex: 1 },
});
