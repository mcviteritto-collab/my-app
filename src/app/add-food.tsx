import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Button, Card, Eyebrow, Field, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { PressedOpacity, Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { MEAL_SLOTS } from '@/data/meals';
import type { FoodEntry, MealSlot } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { weekRecipes } from '@/lib/grocery';
import { FOOD_SOURCE, forGrams, mealForNow, recentFoods, searchFoods, type UsdaFood } from '@/lib/food';
import { recipeLogEntry } from '@/lib/nutrition';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

function ListRow({ title, detail, onPress }: { title: string; detail: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.listRow, { borderColor: theme.border }, pressed && styles.pressed]}>
      <View style={styles.flex}>
        <ThemedText type="small" numberOfLines={2}>
          {title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.detail}>
          {detail}
        </ThemedText>
      </View>
      <ThemedText style={{ color: theme.accent }}>＋</ThemedText>
    </Pressable>
  );
}

const cleanNumber = (t: string) => t.replace(/[^0-9.]/g, '');

export default function AddFood() {
  useMarkInteractive();
  const { logFood } = useSession();
  const theme = useTheme();
  const [meal, setMeal] = useState<MealSlot>(mealForNow);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<UsdaFood | null>(null);
  const [grams, setGrams] = useState('100');
  const results = useMemo(() => searchFoods(query), [query]);

  const [quickName, setQuickName] = useState('');
  const [quickCal, setQuickCal] = useState('');
  const [quickProtein, setQuickProtein] = useState('');
  const [quickCarbs, setQuickCarbs] = useState('');
  const [quickFat, setQuickFat] = useState('');
  const [error, setError] = useState<string | null>(null);

  const add = (entry: Omit<FoodEntry, 'id' | 'day' | 'meal'>) => {
    logFood({ ...entry, meal });
    router.back();
  };

  const g = Number(grams);
  const gramsOk = g > 0 && g <= 5000;
  const preview = picked && gramsOk ? forGrams(picked, g) : null;

  const addQuick = () => {
    const cal = Number(quickCal);
    if (!quickName.trim() || !(cal > 0 && cal < 10000)) {
      setError('Add a name and the calories from the label.');
      return;
    }
    add({
      name: quickName.trim(),
      amount: '1 serving',
      cal: Math.round(cal),
      protein: Number(quickProtein) || 0,
      // Blank means "not on the label", which the log shows as unknown rather than 0.
      carbs: quickCarbs ? Number(quickCarbs) : null,
      fat: quickFat ? Number(quickFat) : null,
      estimate: true,
    });
  };

  return (
    <Screen>
      <View style={styles.chips}>
        {MEAL_SLOTS.map((m) => (
          <Chip key={m} label={m} selected={meal === m} onPress={() => setMeal(m)} />
        ))}
      </View>

      <Field
        label="Search 7,700+ foods"
        value={query}
        onChangeText={(t) => {
          setQuery(t);
          setPicked(null);
        }}
        placeholder="e.g. chicken breast roasted, egg, banana"
        autoCorrect={false}
        returnKeyType="search"
      />

      {picked ? (
        <Card style={{ borderColor: theme.accent, borderWidth: 1.5 }}>
          <ThemedText type="cardTitle">{picked.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Per 100 g: {picked.cal} cal · {picked.protein}g protein · {picked.carbs}g carbs · {picked.fat}g fat
          </ThemedText>
          {picked.portions.length > 0 && (
            <View style={styles.chips}>
              {picked.portions.map((p) => (
                <Chip
                  key={p.label}
                  label={`${p.label} (${p.grams} g)`}
                  selected={Number(grams) === p.grams}
                  onPress={() => setGrams(String(p.grams))}
                />
              ))}
            </View>
          )}
          <Field
            label="Amount (grams)"
            value={grams}
            onChangeText={(t) => setGrams(cleanNumber(t))}
            keyboardType="numeric"
            selectTextOnFocus
          />
          {preview ? (
            <ThemedText style={styles.preview}>
              {preview.cal} cal · {preview.protein}g P · {preview.carbs}g C · {preview.fat}g F
            </ThemedText>
          ) : (
            <ThemedText style={{ color: theme.danger }}>Enter how many grams you ate.</ThemedText>
          )}
          <Button
            title={`Add to ${meal}`}
            disabled={!preview}
            onPress={() =>
              preview &&
              add({
                name: picked.name,
                amount: `${g} g`,
                fdcId: picked.fdcId,
                grams: g,
                cal: preview.cal,
                protein: preview.protein,
                carbs: preview.carbs,
                fat: preview.fat,
              })
            }
          />
          <Button title="Back to results" variant="ghost" onPress={() => setPicked(null)} />
        </Card>
      ) : query.trim() ? (
        <View>
          {results.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              No match. Try fewer or simpler words, like “oats” instead of “oatmeal bowl”, or use Quick add below.
            </ThemedText>
          ) : (
            results.map((f) => (
              <ListRow
                key={f.fdcId}
                title={f.name}
                detail={`${f.cal} cal · ${f.protein}g protein per 100 g`}
                onPress={() => {
                  setPicked(f);
                  setGrams(String(f.portions[0]?.grams ?? 100));
                }}
              />
            ))
          )}
        </View>
      ) : (
        <>
          <RecentList onAdd={(e) => add(e)} />
          <PrepList onAdd={(e) => add(e)} />
        </>
      )}

      {!picked && (
        <Card>
          <Eyebrow>⚡ Quick add (from a food label)</Eyebrow>
          <Field label="Name" value={quickName} onChangeText={setQuickName} placeholder="Protein bar" />
          <View style={styles.chips}>
            <View style={styles.flex}>
              <Field
                label="Calories"
                value={quickCal}
                onChangeText={(t) => setQuickCal(cleanNumber(t))}
                keyboardType="numeric"
                placeholder="200"
              />
            </View>
            <View style={styles.flex}>
              <Field
                label="Protein (g)"
                value={quickProtein}
                onChangeText={(t) => setQuickProtein(cleanNumber(t))}
                keyboardType="numeric"
                placeholder="20"
              />
            </View>
          </View>
          <View style={styles.chips}>
            <View style={styles.flex}>
              <Field
                label="Carbs (g)"
                value={quickCarbs}
                onChangeText={(t) => setQuickCarbs(cleanNumber(t))}
                keyboardType="numeric"
                placeholder="25"
              />
            </View>
            <View style={styles.flex}>
              <Field
                label="Fat (g)"
                value={quickFat}
                onChangeText={(t) => setQuickFat(cleanNumber(t))}
                keyboardType="numeric"
                placeholder="8"
              />
            </View>
          </View>
          {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
          <Button title={`Quick add to ${meal}`} variant="secondary" onPress={addQuick} />
        </Card>
      )}

      <ThemedText type="small" themeColor="textSecondary" style={styles.detail}>
        Food data: {FOOD_SOURCE}, public domain. Numbers are for the food as described (raw vs. cooked matters), so
        pick the closest match and weigh it if you can.
      </ThemedText>
    </Screen>
  );
}

type AddFn = (entry: Omit<FoodEntry, 'id' | 'day' | 'meal'>) => void;

/** One tap re-logs a food exactly as last time. */
function RecentList({ onAdd }: { onAdd: AddFn }) {
  const { profile } = useSession();
  const recent = recentFoods(profile.foodLog);
  if (!recent.length) return null;
  return (
    <View>
      <Eyebrow>🔁 Recent</Eyebrow>
      {recent.map(({ id: _id, day: _day, meal: _meal, ...e }) => (
        <ListRow
          key={`${e.name}|${e.amount}`}
          title={e.name}
          detail={`${e.amount} · ${e.estimate ? '~' : ''}${e.cal} cal · ${Math.round(e.protein)}g protein`}
          onPress={() => onAdd(e)}
        />
      ))}
    </View>
  );
}

/** This week's prepped meals, with each recipe's numbers worked out from USDA data. */
function PrepList({ onAdd }: { onAdd: AddFn }) {
  const { profile } = useSession();
  const recipes = weekRecipes(profile.mealPrep);
  if (!recipes.length) return null;
  return (
    <View>
      <Eyebrow>🥡 From my meal prep</Eyebrow>
      {recipes.map((r) => (
        <ListRow
          key={r.id}
          title={`${r.emoji} ${r.name}`}
          detail={`1 serving · ${r.calories} cal · ${r.protein}g P · ${r.carbs}g C · ${r.fat}g F`}
          onPress={() => onAdd(recipeLogEntry(r, 1))}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  pressed: { opacity: PressedOpacity },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  detail: Type.fine,
  preview: Type.cardTitle,
});
