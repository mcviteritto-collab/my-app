import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Eyebrow } from '@/components/kit';
import { MacroProgress } from '@/components/macro-row';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { MEAL_SLOTS } from '@/data/meals';
import { useTheme } from '@/hooks/use-theme';
import { dayKey } from '@/lib/dates';
import { FOOD_SOURCE, dayEntries, sumEntries } from '@/lib/food';
import { dailyTargets } from '@/lib/targets';

const n = (x: number | null) => (x === null ? '–' : String(Math.round(x)));

/** Meals tab: today's food table (Food | Cal | P | C | F) with totals against the daily targets. */
export function FoodLogCard() {
  const { profile, removeFood } = useSession();
  const theme = useTheme();
  const entries = dayEntries(profile.foodLog, dayKey(new Date()));
  const sum = sumEntries(entries);
  const target = dailyTargets(profile);

  return (
    <Card>
      <Eyebrow>🍽️ Today’s food</Eyebrow>

      {target ? (
        <>
          <MacroProgress
            eaten={{ calories: sum.cal, protein: sum.protein, carbs: sum.carbs, fat: sum.fat }}
            target={target}
          />
          <Button title="Change my targets" variant="ghost" onPress={() => router.push('/targets')} />
        </>
      ) : (
        <>
          <ThemedText style={styles.big}>{sum.cal.toLocaleString()} cal</ThemedText>
          <Button title="🎯 Set my daily calorie & macro targets" variant="secondary" onPress={() => router.push('/targets')} />
        </>
      )}

      {entries.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          Nothing logged yet today. Weigh your food in grams for the most accurate numbers.
        </ThemedText>
      ) : (
        <View>
          <View style={[styles.row, styles.headRow, { borderColor: theme.border }]}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.food}>
              Food
            </ThemedText>
            {['Cal', 'P', 'C', 'F'].map((h, i) => (
              <ThemedText key={h} type="smallBold" themeColor="textSecondary" style={i ? styles.num : styles.cal}>
                {h}
              </ThemedText>
            ))}
            <View style={styles.x} />
          </View>

          {MEAL_SLOTS.map((meal) => {
            const items = entries.filter((e) => e.meal === meal);
            if (!items.length) return null;
            return (
              <View key={meal}>
                <ThemedText type="small" themeColor="textSecondary" style={styles.meal}>
                  {meal}
                </ThemedText>
                {items.map((e) => (
                  <View key={e.id} style={[styles.row, { borderColor: theme.border }]}>
                    <View style={styles.food}>
                      <ThemedText type="small" numberOfLines={2}>
                        {e.name}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary" style={styles.amount}>
                        {e.amount}
                        {e.estimate ? ' · estimate' : ''}
                      </ThemedText>
                    </View>
                    <ThemedText type="small" style={styles.cal}>
                      {e.estimate ? '~' : ''}
                      {e.cal}
                    </ThemedText>
                    <ThemedText type="small" style={styles.num}>
                      {n(e.protein)}
                    </ThemedText>
                    <ThemedText type="small" style={styles.num}>
                      {n(e.carbs)}
                    </ThemedText>
                    <ThemedText type="small" style={styles.num}>
                      {n(e.fat)}
                    </ThemedText>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${e.name}`}
                      hitSlop={8}
                      onPress={() => removeFood(e.id)}
                      style={styles.x}>
                      <ThemedText type="small" themeColor="textSecondary">
                        ✕
                      </ThemedText>
                    </Pressable>
                  </View>
                ))}
              </View>
            );
          })}

          <View style={[styles.row, styles.totalRow, { borderColor: theme.text }]}>
            <ThemedText type="smallBold" style={styles.food}>
              Total
            </ThemedText>
            <ThemedText type="smallBold" style={styles.cal}>
              {sum.cal}
            </ThemedText>
            <ThemedText type="smallBold" style={styles.num}>
              {n(sum.protein)}
            </ThemedText>
            <ThemedText type="smallBold" style={styles.num}>
              {n(sum.carbs)}
              {sum.partial ? '+' : ''}
            </ThemedText>
            <ThemedText type="smallBold" style={styles.num}>
              {n(sum.fat)}
              {sum.partial ? '+' : ''}
            </ThemedText>
            <View style={styles.x} />
          </View>
          <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
            P = protein, C = carbs, F = fat, in grams.{sum.partial ? ' “+” means some foods had no carb/fat info.' : ''}
          </ThemedText>
        </View>
      )}

      <Button title="+ Add food" onPress={() => router.push('/add-food')} />
      <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
        Nutrition data: {FOOD_SOURCE}.
      </ThemedText>
      <Button title="About our nutrition numbers" variant="ghost" onPress={() => router.push('/nutrition-sources')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  big: { fontSize: 26, lineHeight: 32, fontWeight: 900 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headRow: { paddingTop: 0 },
  totalRow: { borderBottomWidth: 0, borderTopWidth: 1.5 },
  food: { flex: 1 },
  amount: { fontSize: 12, lineHeight: 16 },
  cal: { width: 46, textAlign: 'right', fontVariant: ['tabular-nums'] },
  num: { width: 32, textAlign: 'right', fontVariant: ['tabular-nums'] },
  x: { width: 20, alignItems: 'flex-end' },
  meal: { marginTop: Spacing.two, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 },
  note: { fontSize: 12, lineHeight: 16 },
});
