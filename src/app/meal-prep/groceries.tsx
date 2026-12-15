import { router } from 'expo-router';
import { useState } from 'react';

import { CheckRow } from '@/components/check-row';
import { Button, Card, Eyebrow, ProgressBar, Screen } from '@/components/kit';
import { LockedCard } from '@/components/locked-card';
import { ThemedText } from '@/components/themed-text';
import { WeekTabs } from '@/components/week-tabs';
import { useSession } from '@/context/session';
import { mealPlanById, planWeek } from '@/data/meals';
import { canUseWeek, groceryList, shoppingLabel, weekDates, weekRecipes } from '@/lib/grocery';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function Groceries() {
  useMarkInteractive();
  const { profile, toggleGrocery, applyMealPlan } = useSession();
  const mp = profile.mealPrep;
  const plan = mp.planId ? mealPlanById(mp.planId) : undefined;
  const activeWeek = plan ? (mp.planWeek ?? 1) : null;
  // Which week's list is on screen. Only the week you're on can be checked off.
  const [shown, setShown] = useState(activeWeek ?? 1);

  const isActive = !plan || shown === activeWeek;
  const menu = plan && !isActive ? { week: planWeek(plan, shown), days: mp.days } : mp;
  const groups = groceryList(menu);
  const all = groups.flatMap((g) => g.items);
  const bought = all.filter((i) => mp.bought.includes(i.key)).length;
  const dates = plan ? weekDates(plan, shown, profile) : null;
  const locked = !!plan && !canUseWeek(plan, shown, profile);

  if (!all.length) {
    return (
      <Screen>
        <ThemedText>Your week is empty. Pick some recipes on the Meal Prep tab first.</ThemedText>
        <Button title="Back to meal prep" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      {plan && (
        <>
          <ThemedText type="smallBold">
            {plan.emoji} {plan.title}
          </ThemedText>
          <WeekTabs count={plan.weeks.length} value={shown} onChange={setShown} />
          <Eyebrow>
            Week {shown}
            {dates ? ` · ${dates}` : ''}
            {isActive ? ' · This week' : ''}
          </Eyebrow>
          <ThemedText type="small" themeColor="textSecondary">
            {weekRecipes(menu)
              .map((r) => `${r.emoji} ${r.name}`)
              .join('  ·  ')}
          </ThemedText>
        </>
      )}

      {locked ? (
        <LockedCard what="week’s menu" />
      ) : (
        <>
          {isActive ? (
            <>
              <ThemedText themeColor="textSecondary">
                Everything for {mp.days} days, sorted by store section. Tap items as they go in your cart.
              </ThemedText>
              <ProgressBar value={bought / all.length} />
              <ThemedText type="small" themeColor="textSecondary">
                {bought} of {all.length} in your cart
              </ThemedText>
            </>
          ) : (
            <Card>
              <ThemedText type="small" themeColor="textSecondary">
                A look ahead at Week {shown}’s shopping for {mp.days} days. Switch to it to check items off.
              </ThemedText>
              {plan && (
                <Button
                  title={`Switch my meal prep to Week ${shown}`}
                  variant="secondary"
                  onPress={() => applyMealPlan(plan.id, shown)}
                />
              )}
            </Card>
          )}

          {groups.map((g) => (
            <Card key={g.aisle}>
              <ThemedText type="cardTitle">{g.aisle}</ThemedText>
              {g.items.map((item) =>
                isActive ? (
                  <CheckRow
                    key={item.key}
                    label={shoppingLabel(item)}
                    checked={mp.bought.includes(item.key)}
                    onPress={() => toggleGrocery(item.key)}
                  />
                ) : (
                  <ThemedText key={item.key} type="small">
                    • {shoppingLabel(item)}
                  </ThemedText>
                )
              )}
            </Card>
          ))}

          <ThemedText type="small" themeColor="textSecondary">
            Already have salt, pepper, oil and spices? Skip them. Amounts are rounded up so you won’t run short.
          </ThemedText>
          {isActive && bought === all.length && (
            <Button title="All shopped! Start prep day 👩‍🍳" onPress={() => router.replace('/meal-prep/cook')} />
          )}
        </>
      )}
    </Screen>
  );
}
