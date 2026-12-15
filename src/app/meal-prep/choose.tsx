import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge, Button, PressableCard, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { fastDay } from '@/components/daniel-fast-card';
import { DANIEL_FAST_LENGTH } from '@/data/daniel-fast';
import { MEAL_SLOTS, RECIPES, isDanielFastRecipe } from '@/data/meals';
import type { MealSlot } from '@/data/types';
import { canUse } from '@/lib/progress';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function ChooseRecipe() {
  useMarkInteractive();
  const params = useLocalSearchParams<{ slot: string }>();
  const slot: MealSlot = MEAL_SLOTS.find((s) => s === params.slot) ?? 'Lunch';
  const { profile, setMealRecipe } = useSession();
  const goal = profile.answers?.goal;
  const current = profile.mealPrep.week[slot];
  const day = fastDay(profile);
  const fasting = !!day && day <= DANIEL_FAST_LENGTH;
  const options = RECIPES.filter((r) => r.slot === slot && (!fasting || isDanielFastRecipe(r))).sort(
    (a, b) => Number(!!goal && b.goals.includes(goal)) - Number(!!goal && a.goals.includes(goal))
  );

  return (
    <Screen>
      <ThemedText themeColor="textSecondary">
        Pick your {slot.toLowerCase()} for this week. Tap a recipe to see it.
        {fasting ? ' Showing Daniel Fast recipes only while you’re fasting.' : ''}
      </ThemedText>

      {options.map((r) => {
        const locked = !canUse(r, profile);
        return (
          <PressableCard key={r.id} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r.id } })}>
            <View style={styles.row}>
              <ThemedText style={styles.emoji}>{r.emoji}</ThemedText>
              <View style={styles.flex}>
                <ThemedText type="rowTitle">
                  {r.name} {locked ? '🔒' : ''}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {r.calories} cal · {r.protein}g protein · {r.carbs}g carbs · {r.fat}g fat · {r.minutes} min
                </ThemedText>
              </View>
            </View>
            {current === r.id ? (
              <Badge>✓ In your week</Badge>
            ) : (
              goal && r.goals.includes(goal) && <Badge>⭐ Fits your goal</Badge>
            )}
            {!locked && current !== r.id && (
              <Button
                title="Use this"
                variant="secondary"
                onPress={() => {
                  setMealRecipe(slot, r.id);
                  router.back();
                }}
              />
            )}
          </PressableCard>
        );
      })}

      {current && (
        <Button
          title={`Skip ${slot.toLowerCase()} prep`}
          variant="ghost"
          onPress={() => {
            setMealRecipe(slot, null);
            router.back();
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  emoji: Type.rowEmoji,
  flex: { flex: 1 },
});
