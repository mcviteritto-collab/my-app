import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Badge, Button, Field, PressableCard } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { MEAL_PLANS, MEAL_SLOTS, RECIPES, isDanielFastRecipe, type Recipe } from '@/data/meals';
import type { MealSlot } from '@/data/types';
import { canUse } from '@/lib/progress';

export type RecipeFor = 'all' | 'her' | 'him';
type Sort = 'protein' | 'calories' | 'name';

/** Recipes built for a group, plus every recipe in that group's meal plans. */
function recipesFor(who: 'her' | 'him') {
  const ids = new Set(
    MEAL_PLANS.filter((p) => p.forWho === who).flatMap((p) => p.weeks.flatMap((w) => Object.values(w)))
  );
  return (r: Recipe) => r.forWho === who || ids.has(r.id);
}
const FOR_HER = recipesFor('her');
const FOR_HIM = recipesFor('him');

/** The recipe book: every recipe in the app, with real USDA macros, to search and filter. */
export function RecipeBook({ initialFor = 'all' }: { initialFor?: RecipeFor }) {
  const { profile } = useSession();
  const [query, setQuery] = useState('');
  const [slot, setSlot] = useState<MealSlot | 'all'>('all');
  const [who, setWho] = useState<RecipeFor>(initialFor);
  const [sort, setSort] = useState<Sort>('protein');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECIPES.filter(
      (r) =>
        (slot === 'all' || r.slot === slot) &&
        (who === 'all' || (who === 'her' ? FOR_HER(r) : FOR_HIM(r))) &&
        (!q || r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.name.toLowerCase().includes(q)))
    ).sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name) : sort === 'calories' ? a.calories - b.calories : b.protein - a.protein
    );
  }, [query, slot, who, sort]);

  return (
    <>
      <Field
        label="Search recipes or ingredients"
        value={query}
        onChangeText={setQuery}
        placeholder="e.g. salmon, oats, chicken"
        autoCorrect={false}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="All meals" selected={slot === 'all'} onPress={() => setSlot('all')} />
        {MEAL_SLOTS.map((s) => (
          <Chip key={s} label={s} selected={slot === s} onPress={() => setSlot(s)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="Everyone" selected={who === 'all'} onPress={() => setWho('all')} />
        <Chip label="🌸 For women" selected={who === 'her'} onPress={() => setWho('her')} />
        <Chip label="💪 For men" selected={who === 'him'} onPress={() => setWho('him')} />
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="Most protein" selected={sort === 'protein'} onPress={() => setSort('protein')} />
        <Chip label="Fewest calories" selected={sort === 'calories'} onPress={() => setSort('calories')} />
        <Chip label="A to Z" selected={sort === 'name'} onPress={() => setSort('name')} />
      </ScrollView>

      <ThemedText type="small" themeColor="textSecondary">
        {list.length} {list.length === 1 ? 'recipe' : 'recipes'} · numbers are per serving, counted from USDA food
        data
      </ThemedText>

      {list.map((r) => {
        const locked = !canUse(r, profile);
        return (
          <PressableCard key={r.id} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r.id } })}>
            <View style={styles.row}>
              <ThemedText style={styles.emoji}>{r.emoji}</ThemedText>
              <View style={styles.flex}>
                <ThemedText type="smallBold" style={styles.name}>
                  {r.name} {locked ? '🔒' : ''}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {r.slot} · {r.minutes} min
                </ThemedText>
                <ThemedText type="small">
                  {r.calories} cal · {r.protein}g protein · {r.carbs}g carbs · {r.fat}g fat
                </ThemedText>
              </View>
            </View>
            {r.forWho === 'her' && <Badge>🌸 For women</Badge>}
            {r.forWho === 'him' && <Badge>💪 For men</Badge>}
            {isDanielFastRecipe(r) && <Badge>🌿 Daniel Fast</Badge>}
          </PressableCard>
        );
      })}
      {list.length === 0 && (
        <ThemedText type="small" themeColor="textSecondary">
          No recipes match. Try another word or clear a filter.
        </ThemedText>
      )}
      <Button title="About our nutrition numbers" variant="ghost" onPress={() => router.push('/nutrition-sources')} />
    </>
  );
}

const styles = StyleSheet.create({
  chips: { gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  emoji: { fontSize: 32, lineHeight: 40 },
  flex: { flex: 1, gap: 2 },
  name: { fontSize: 16 },
});
