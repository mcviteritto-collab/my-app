import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Button, Card, Disclaimer, Eyebrow, Heading, Screen } from '@/components/kit';
import { LockedCard } from '@/components/locked-card';
import { MacroRow } from '@/components/macro-row';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { MEAL_SLOTS, recipeById } from '@/data/meals';
import type { MealSlot } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { FOOD_SOURCE } from '@/lib/food';
import { formatAmount } from '@/lib/grocery';
import { recipeLogEntry, recipeNutrition, scaleMacros } from '@/lib/nutrition';
import { canUse } from '@/lib/progress';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

const SERVINGS = [0.5, 1, 1.5, 2];

export default function RecipeDetail() {
  useMarkInteractive();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, setMealRecipe, logFood } = useSession();
  const theme = useTheme();
  const recipe = recipeById(id);
  const [servings, setServings] = useState(1);
  const [meal, setMeal] = useState<MealSlot | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [logged, setLogged] = useState(false);

  if (!recipe) {
    return (
      <Screen>
        <Heading title="Recipe not found" />
        <Button title="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const locked = !canUse(recipe, profile);
  const days = profile.mealPrep.days;
  const inWeek = profile.mealPrep.week[recipe.slot] === recipe.id;
  const { parts } = recipeNutrition(recipe.ingredients);
  const notCounted = parts.filter((p) => !p.counted);
  const logMeal = meal ?? recipe.slot;

  return (
    <Screen>
      <Heading title={`${recipe.emoji} ${recipe.name}`} subtitle={`${recipe.slot} · ${recipe.minutes} min`} />
      <Card>
        <Eyebrow>Per serving</Eyebrow>
        <MacroRow macros={recipe} />
        <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
          Worked out from {FOOD_SOURCE} for each ingredient.
          {notCounted.length ? ` Not counted: ${notCounted.map((p) => p.name).join(', ')}.` : ''}
        </ThemedText>
        <Pressable accessibilityRole="button" onPress={() => setShowWhy((v) => !v)} hitSlop={6}>
          <ThemedText type="smallBold" style={{ color: theme.accent }}>
            {showWhy ? 'Hide' : 'See'} the numbers for each ingredient
          </ThemedText>
        </Pressable>
        {showWhy &&
          parts.map((p) => (
            <View key={p.name} style={[styles.part, { borderColor: theme.border }]}>
              <View style={styles.flex}>
                <ThemedText type="small">{p.name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
                  {p.counted ? `${p.grams} g · USDA: ${p.usdaName}` : 'Not in the USDA list'}
                  {p.note ? ` · ${p.note}` : ''}
                </ThemedText>
              </View>
              <ThemedText type="small" style={styles.cal}>
                {p.counted ? `${p.cal} cal` : '–'}
              </ThemedText>
            </View>
          ))}
      </Card>

      {locked ? (
        <LockedCard what="recipe" />
      ) : (
        <>
          <Card>
            <ThemedText type="cardTitle">
              Ingredients · {days} servings ({days} days)
            </ThemedText>
            {recipe.ingredients.map((ing) => (
              <View key={ing.name} style={styles.ingredient}>
                <ThemedText type="smallBold" style={styles.amount}>
                  {formatAmount(ing.amount * days, ing.unit)}
                </ThemedText>
                <ThemedText type="small" style={styles.flex}>
                  {ing.name}
                </ThemedText>
              </View>
            ))}
            <ThemedText type="small" themeColor="textSecondary">
              Change the number of days on the Meal Prep tab and amounts update automatically.
            </ThemedText>
          </Card>

          <Card>
            <ThemedText type="cardTitle">Steps</ThemedText>
            {recipe.steps.map((s, i) => (
              <ThemedText key={s} type="small">
                {i + 1}. {s}
              </ThemedText>
            ))}
          </Card>

          <Card>
            <ThemedText type="cardTitle">🧊 Storage</ThemedText>
            <ThemedText type="small">{recipe.storage}</ThemedText>
          </Card>

          <Card>
            <Eyebrow>📒 Log it in my tracker</Eyebrow>
            <ThemedText type="small" themeColor="textSecondary">
              How much did you eat?
            </ThemedText>
            <View style={styles.chips}>
              {SERVINGS.map((s) => (
                <Chip key={s} label={`${s} serving${s === 1 ? '' : 's'}`} selected={servings === s} onPress={() => setServings(s)} />
              ))}
            </View>
            <View style={styles.chips}>
              {MEAL_SLOTS.map((m) => (
                <Chip key={m} label={m} selected={logMeal === m} onPress={() => setMeal(m)} />
              ))}
            </View>
            <MacroRow macros={scaleMacros(recipe, servings)} compact />
            <Button
              title={logged ? '✓ Logged. Log again?' : `Add to ${logMeal}`}
              variant={logged ? 'secondary' : 'primary'}
              onPress={() => {
                logFood({ ...recipeLogEntry(recipe, servings), meal: logMeal });
                setLogged(true);
              }}
            />
          </Card>

          {inWeek ? (
            <Button title={`✓ Your ${recipe.slot.toLowerCase()} this week`} variant="secondary" onPress={() => router.back()} />
          ) : (
            <Button
              title={`Use for my ${recipe.slot.toLowerCase()} this week`}
              onPress={() => {
                setMealRecipe(recipe.slot, recipe.id);
                router.back();
              }}
            />
          )}
        </>
      )}
      <Button title="About our nutrition numbers" variant="ghost" onPress={() => router.push('/nutrition-sources')} />
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  ingredient: { flexDirection: 'row', gap: Spacing.three, paddingVertical: Spacing.half },
  amount: { width: 90 },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  note: Type.fine,
  part: { flexDirection: 'row', gap: Spacing.two, paddingVertical: Spacing.one, borderBottomWidth: StyleSheet.hairlineWidth },
  cal: { width: 64, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
