import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Button, Card, Choice, Disclaimer, Eyebrow, Field, Heading, Screen } from '@/components/kit';
import { MacroRow } from '@/components/macro-row';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import type { Body } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { latestWeight } from '@/lib/bulk';
import { ACTIVITY_LEVELS, CALORIE_FLOOR, dailyTargets, goalMode, noTargetsReason, type GoalMode } from '@/lib/targets';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

const GOAL_WORDS: Record<GoalMode, string> = {
  lose: 'Losing fat: about 500 calories under maintenance.',
  maintain: 'Staying where you are: your maintenance calories.',
  build: 'Building muscle: maintenance calories with more protein.',
  bulk: 'Bulking: about 10% over maintenance.',
};

const clean = (t: string) => t.replace(/[^0-9.]/g, '');

/** Daily calorie and macro targets, worked out from published equations (see /nutrition-sources). */
export default function TargetsScreen() {
  useMarkInteractive();
  const { profile, setBody, logWeighIn } = useSession();
  const theme = useTheme();
  const body = profile.body;
  const year = new Date().getFullYear();
  const lb = latestWeight(profile);

  const [sex, setSex] = useState<Body['sex'] | null>(body?.sex ?? null);
  const [age, setAge] = useState(body ? String(year - body.birthYear) : '');
  const [feet, setFeet] = useState(body ? String(Math.floor(body.heightIn / 12)) : '');
  const [inches, setInches] = useState(body ? String(Math.round(body.heightIn % 12)) : '');
  const [weight, setWeight] = useState(lb !== null ? String(lb) : '');
  const [activity, setActivity] = useState<Body['activity'] | null>(body?.activity ?? null);
  const [pregnant, setPregnant] = useState(!!body?.pregnant);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const a = Number(age);
    const h = Number(feet) * 12 + Number(inches || 0);
    const w = Number(weight);
    if (!sex) return setError('Pick woman or man. The equations are different for each.');
    if (!(a >= 13 && a <= 100)) return setError('Enter your age in years.');
    if (!(h >= 48 && h <= 96)) return setError('Enter your height in feet and inches.');
    if (!(w >= 60 && w <= 600)) return setError('Enter your weight in pounds, like 160.');
    if (!activity) return setError('Pick how active you are.');
    setError(null);
    setBody({ sex, birthYear: year - Math.round(a), heightIn: h, activity, pregnant: sex === 'female' && pregnant });
    if (w !== lb) logWeighIn(Math.round(w * 10) / 10);
  };

  const t = dailyTargets(profile);
  const reason = body ? noTargetsReason(body, lb) : null;
  const mode = goalMode(profile);

  return (
    <Screen>
      <Heading
        title="My daily targets"
        subtitle="Calories, protein, carbs and fat for your body and your goal, from published nutrition science."
      />

      {t && (
        <Card style={{ borderColor: theme.accent, borderWidth: 1.5 }}>
          <Eyebrow>🎯 Your targets each day</Eyebrow>
          <MacroRow macros={t} />
          <ThemedText type="small" themeColor="textSecondary">
            {GOAL_WORDS[mode]} Your maintenance is about {t.maintenance.toLocaleString()} calories.
            {t.floored && body
              ? ` We don’t go below ${CALORIE_FLOOR[body.sex].toLocaleString()} calories a day, the low end of the range in adult weight-loss guidelines.`
              : ''}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Protein is {mode === 'maintain' ? '1.2' : '1.6'} g per kg of your weight. Fat is about 30% of calories, and
            carbs make up the rest. Your goal comes from your answers, so change it there.
          </ThemedText>
          <Button title="How we work this out" variant="ghost" onPress={() => router.push('/nutrition-sources')} />
        </Card>
      )}
      {reason && (
        <Card>
          <ThemedText type="small">{reason}</ThemedText>
        </Card>
      )}

      <Card>
        <Eyebrow>About you</Eyebrow>
        <View style={styles.chips}>
          <Chip label="Woman" selected={sex === 'female'} onPress={() => setSex('female')} />
          <Chip label="Man" selected={sex === 'male'} onPress={() => setSex('male')} />
        </View>
        <View style={styles.row}>
          <View style={styles.flex}>
            <Field label="Age" value={age} onChangeText={(v) => setAge(clean(v))} keyboardType="numeric" placeholder="30" />
          </View>
          <View style={styles.flex}>
            <Field label="Weight (lb)" value={weight} onChangeText={(v) => setWeight(clean(v))} keyboardType="numeric" placeholder="160" />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.flex}>
            <Field label="Height (ft)" value={feet} onChangeText={(v) => setFeet(clean(v))} keyboardType="numeric" placeholder="5" />
          </View>
          <View style={styles.flex}>
            <Field label="(in)" value={inches} onChangeText={(v) => setInches(clean(v))} keyboardType="numeric" placeholder="6" />
          </View>
        </View>

        <ThemedText type="smallBold">How active are you?</ThemedText>
        {ACTIVITY_LEVELS.map((l) => (
          <Choice key={l.id} label={l.label} detail={l.detail} selected={activity === l.id} onPress={() => setActivity(l.id)} />
        ))}

        {sex === 'female' && (
          <Choice
            label="I’m pregnant or breastfeeding"
            detail="Needs change, so we’ll point you to your doctor instead of setting targets."
            selected={pregnant}
            onPress={() => setPregnant((v) => !v)}
          />
        )}

        {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
        <Button title={body ? 'Update my targets' : 'Get my targets'} onPress={save} />
      </Card>

      <ThemedText type="small" themeColor="textSecondary">
        These are starting points. If your weight isn’t moving the way you want after 2–3 weeks, adjust by about 250
        calories a day. A registered dietitian can give advice made for you.
      </ThemedText>
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  row: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
});
