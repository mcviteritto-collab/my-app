import { router } from 'expo-router';
import { useState } from 'react';

import { CheckRow } from '@/components/check-row';
import { Button, Card, ProgressBar, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';
import { prepStepKey, weekRecipes } from '@/lib/grocery';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function PrepDay() {
  useMarkInteractive();
  const { profile, togglePrepStep, finishPrep } = useSession();
  const theme = useTheme();
  const [finished, setFinished] = useState(false);
  const mp = profile.mealPrep;
  // Longest recipes first, so the oven and rice are going while you do the quick stuff.
  const recipes = [...weekRecipes(mp)].sort((a, b) => b.minutes - a.minutes);
  const total = recipes.reduce((n, r) => n + r.steps.length, 0);
  const done = recipes.reduce(
    (n, r) => n + r.steps.filter((_, i) => mp.prepDone.includes(prepStepKey(r.id, i))).length,
    0
  );

  if (finished) {
    return (
      <Screen>
        <Card style={{ backgroundColor: theme.accentSoft }}>
          <ThemedText style={{ fontSize: 44, lineHeight: 52 }}>🎉</ThemedText>
          <ThemedText type="cardTitle">
            Prep done! {mp.days} days of meals are ready.
          </ThemedText>
          <ThemedText type="small">
            That’s the hardest part of eating well, handled. Label your containers with the day so you eat the
            oldest first.
          </ThemedText>
          <Button title="Back to meal prep" onPress={() => router.back()} />
        </Card>
      </Screen>
    );
  }

  if (!recipes.length) {
    return (
      <Screen>
        <ThemedText>Your week is empty. Pick some recipes on the Meal Prep tab first.</ThemedText>
        <Button title="Back to meal prep" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Card>
        <ThemedText type="cardTitle">🧭 Game plan</ThemedText>
        <ThemedText type="small">
          1. Get out {mp.days * recipes.length} containers. 2. Turn on the oven and start any rice or pasta first. 3.
          Work top to bottom — longer recipes are listed first so things cook while you do the quick ones.
        </ThemedText>
      </Card>
      <ProgressBar value={total ? done / total : 0} />
      <ThemedText type="small" themeColor="textSecondary">
        {done} of {total} steps done
      </ThemedText>

      {recipes.map((r) => (
        <Card key={r.id}>
          <ThemedText type="rowTitle">
            {r.emoji} {r.name}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {r.slot} · {r.minutes} min · {r.storage}
          </ThemedText>
          {r.steps.map((s, i) => {
            const key = prepStepKey(r.id, i);
            return (
              <CheckRow key={key} label={s} checked={mp.prepDone.includes(key)} onPress={() => togglePrepStep(key)} />
            );
          })}
        </Card>
      ))}

      <Button
        title={done === total ? 'Finish prep day 🎉' : 'Finish early'}
        variant={done === total ? 'primary' : 'secondary'}
        onPress={() => {
          finishPrep();
          setFinished(true);
        }}
      />
      <ThemedText type="small" themeColor="textSecondary">
        Food safety: cook chicken and turkey to 165°F (74°C), cool food before lidding, and refrigerate within 2 hours.
      </ThemedText>
    </Screen>
  );
}
