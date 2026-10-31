import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Eyebrow, Field, ProgressBar } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { mealPlanById } from '@/data/meals';
import { useTheme } from '@/hooks/use-theme';
import { bulkOn, bulkTargets, bulkTrend, latestWeight, weighInDue } from '@/lib/bulk';
import { totals, weekRecipes } from '@/lib/grocery';
import { canUse } from '@/lib/progress';

function WeighInForm({ cta = 'Save weigh-in' }: { cta?: string }) {
  const { logWeighIn } = useSession();
  const theme = useTheme();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const lb = Number(value);
    if (!(lb >= 60 && lb <= 600)) {
      setError('Enter your weight in pounds, like 160.');
      return;
    }
    logWeighIn(Math.round(lb * 10) / 10);
    setValue('');
    setError(null);
  };

  return (
    <>
      <Field
        label="Your weight (lb)"
        value={value}
        onChangeText={(t) => setValue(t.replace(/[^0-9.]/g, ''))}
        keyboardType="numeric"
        placeholder="160"
        onSubmitEditing={save}
      />
      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
      <Button title={cta} onPress={save} />
    </>
  );
}

/** Today tab: weekly weigh-in while bulking, then the trend. */
export function WeighInCard() {
  const { profile } = useSession();
  const theme = useTheme();
  if (!bulkOn(profile)) return null;

  const trend = bulkTrend(profile);
  const lb = latestWeight(profile);

  return (
    <Card>
      <Eyebrow>⚖️ Bulk · Weekly weigh-in</Eyebrow>
      {lb !== null && (
        <View style={styles.rowBetween}>
          <ThemedText style={styles.big}>{lb} lb</ThemedText>
          {trend && (
            <ThemedText type="smallBold" style={{ color: theme.accent }}>
              {trend.gained >= 0 ? '+' : ''}
              {trend.gained} lb · {trend.perWeek} lb/week
            </ThemedText>
          )}
        </View>
      )}
      <ThemedText type="small" themeColor="textSecondary">
        {trend
          ? trend.advice
          : lb === null
            ? 'Weigh yourself once a week, same day, first thing in the morning. Aim to gain about ½ lb a week.'
            : 'Weigh in again next week to see your trend.'}
      </ThemedText>
      {weighInDue(profile) && <WeighInForm cta={lb === null ? 'Start my bulk' : 'Save this week’s weight'} />}
    </Card>
  );
}

/** Meal Prep tab: daily calorie and protein targets, and how much the week's prep covers. */
export function BulkTargetsCard() {
  const { profile, setBulk, applyMealPlan } = useSession();
  const theme = useTheme();
  if (profile.answers?.goal !== 'build-muscle') return null;

  if (!bulkOn(profile)) {
    return (
      <Card>
        <Eyebrow>🍚 Want to gain weight?</Eyebrow>
        <ThemedText type="small" themeColor="textSecondary">
          Bulk mode gives you a daily calorie and protein target and a weekly weigh-in.
        </ThemedText>
        <Button title="Turn on Bulk mode" variant="secondary" onPress={() => setBulk(true)} />
      </Card>
    );
  }

  const lb = latestWeight(profile);
  const bulkPlan = mealPlanById('bulk-fuel');
  const usingBulkFuel = !!bulkPlan && Object.entries(bulkPlan.recipes).every(
    ([slot, id]) => profile.mealPrep.week[slot as keyof typeof bulkPlan.recipes] === id
  );

  return (
    <Card style={[styles.card, { borderColor: theme.accent }]}>
      <Eyebrow>🍚 Bulk mode · Daily targets</Eyebrow>
      {lb === null ? (
        <>
          <ThemedText type="small" themeColor="textSecondary">
            Add your weight to get your daily targets.
          </ThemedText>
          <WeighInForm cta="Get my targets" />
        </>
      ) : (
        <BulkTargets lb={lb} />
      )}
      {bulkPlan && !usingBulkFuel && (
        <Button
          title={canUse(bulkPlan, profile) ? 'Use the Bulk Fuel meal plan' : 'Bulk Fuel meal plan 🔒'}
          variant="secondary"
          onPress={() => (canUse(bulkPlan, profile) ? applyMealPlan(bulkPlan.id) : router.push('/plans'))}
        />
      )}
      <Button title="Turn off Bulk mode" variant="ghost" onPress={() => setBulk(false)} />
    </Card>
  );
}

function BulkTargets({ lb }: { lb: number }) {
  const { profile } = useSession();
  const t = bulkTargets(lb);
  const prep = totals(weekRecipes(profile.mealPrep));
  const short = t.calories - prep.calories;

  return (
    <View style={styles.targets}>
      <View style={styles.rowBetween}>
        <View>
          <ThemedText style={styles.big}>{t.calories.toLocaleString()}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            calories a day
          </ThemedText>
        </View>
        <View style={styles.right}>
          <ThemedText style={styles.big}>{t.protein}g</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            protein a day
          </ThemedText>
        </View>
      </View>
      <Eyebrow>Your meal prep covers</Eyebrow>
      <ProgressBar value={prep.calories / t.calories} />
      <ThemedText type="small" themeColor="textSecondary">
        {prep.calories.toLocaleString()} of {t.calories.toLocaleString()} cal · {prep.protein} of {t.protein}g protein.{' '}
        {short > 300
          ? `Eat about ${(Math.round(short / 50) * 50).toLocaleString()} more calories from other meals, or prep bigger portions.`
          : 'Your prep hits your target. Nice!'}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Based on {lb} lb. This is an estimate. Your weekly weigh-in shows if you need more or less.
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderLeftWidth: 4 },
  targets: { gap: Spacing.two },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  right: { alignItems: 'flex-end' },
  big: { fontSize: 26, lineHeight: 32, fontWeight: 900 },
});
