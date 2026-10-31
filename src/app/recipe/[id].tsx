import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Disclaimer, Heading, Screen } from '@/components/kit';
import { LockedCard } from '@/components/locked-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { recipeById } from '@/data/meals';
import { formatAmount } from '@/lib/grocery';
import { canUse } from '@/lib/progress';

export default function RecipeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, setMealRecipe } = useSession();
  const recipe = recipeById(id);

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

  return (
    <Screen>
      <Heading title={`${recipe.emoji} ${recipe.name}`} subtitle={`${recipe.slot} · ${recipe.minutes} min`} />
      <ThemedText type="small" themeColor="textSecondary">
        Per serving: {recipe.calories} cal · {recipe.protein}g protein
      </ThemedText>

      {locked ? (
        <LockedCard what="recipe" />
      ) : (
        <>
          <Card>
            <ThemedText type="smallBold">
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
            <ThemedText type="smallBold">Steps</ThemedText>
            {recipe.steps.map((s, i) => (
              <ThemedText key={s} type="small">
                {i + 1}. {s}
              </ThemedText>
            ))}
          </Card>

          <Card>
            <ThemedText type="smallBold">🧊 Storage</ThemedText>
            <ThemedText type="small">{recipe.storage}</ThemedText>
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
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  ingredient: { flexDirection: 'row', gap: Spacing.three, paddingVertical: 2 },
  amount: { width: 90 },
  flex: { flex: 1 },
});
