import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TrackingSample } from '@/components/daily-tracking';
import { Icon } from '@/components/icon';
import { Button, Card, Choice, Eyebrow, Heading, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import type { Tracking } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { HEALTH_NAME, connectHealth } from '@/lib/health';
import { STEP_GOALS, defaultTracking, defaultWaterGoalMl, formatWater, glassMl } from '@/lib/water';

const POINTS = [
  'Water, steps and food: turn on only what you want',
  'One tap for a glass of water, and real USDA numbers for food',
  'Fuel for your training, not a diet',
];

/**
 * Daily tracking: an intro, then picking what to track and the daily goals.
 * Opens on the intro the first time; ?step=pick goes straight to the choices.
 */
export default function TrackingScreen() {
  useMarkInteractive();
  const params = useLocalSearchParams<{ step?: string }>();
  const { profile } = useSession();
  const [step, setStep] = useState<'intro' | 'pick'>(params.step === 'pick' || profile.tracking ? 'pick' : 'intro');
  return step === 'intro' ? <Intro onNext={() => setStep('pick')} /> : <Pick />;
}

function Intro({ onNext }: { onNext: () => void }) {
  const theme = useTheme();
  return (
    <Screen>
      <View style={[styles.frame, { borderColor: theme.glassBorder }]}>
        <TrackingSample />
      </View>
      <ThemedText style={styles.headline}>Your daily numbers.{'\n'}All in one place.</ThemedText>
      <View style={styles.points}>
        {POINTS.map((p) => (
          <View key={p} style={styles.point}>
            <View style={[styles.tick, { backgroundColor: theme.accentSoft }]}>
              <Icon icon={Check} color={theme.accent} />
            </View>
            <ThemedText type="body" style={styles.flex}>
              {p}
            </ThemedText>
          </View>
        ))}
      </View>
      <Button title="Set up my tracking" onPress={onNext} />
      <ThemedText type="small" style={[styles.verse, { color: theme.accentAlt }]}>
        “Whether therefore ye eat, or drink… do all to the glory of God.” 1 Corinthians 10:31
      </ThemedText>
    </Screen>
  );
}

function Pick() {
  const { profile, setTracking, setHealthConnected } = useSession();
  const theme = useTheme();
  const [t, setT] = useState<Tracking>(profile.tracking ?? defaultTracking(profile.body));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const change = (patch: Partial<Tracking>) => setT((cur) => ({ ...cur, ...patch }));
  const glass = glassMl(t.unit);
  const suggested = defaultWaterGoalMl(profile.body);

  const save = async () => {
    if (!t.water && !t.steps && !t.macros) return setError('Pick at least one thing to track.');
    setError(null);
    // Ask for steps and walking distance. The phone only asks about the ones not allowed yet.
    if (t.steps && HEALTH_NAME) {
      setBusy(true);
      const ok = await connectHealth();
      setBusy(false);
      if (ok) setHealthConnected(true);
    }
    setTracking(t);
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/meals', params: { section: 'calories' } } as Href);
  };

  return (
    <Screen>
      <Heading title="What to track" subtitle="Pick what you want to see each day. You can change it any time." />

      <View style={styles.choices}>
        <Choice
          multi
          label="💧 Water"
          detail="One tap for each glass, with a streak."
          selected={t.water}
          onPress={() => change({ water: !t.water })}
        />
        <Choice
          multi
          label="👟 Steps"
          detail={HEALTH_NAME ? `From ${HEALTH_NAME} and your watch.` : 'Works in the phone app with your watch.'}
          selected={t.steps}
          onPress={() => change({ steps: !t.steps })}
        />
        <Choice
          multi
          label="🔥 Calories and protein"
          detail="From the food you log below."
          selected={t.macros}
          onPress={() => change({ macros: !t.macros })}
        />
      </View>

      {t.water && (
        <Card>
          <Eyebrow>💧 Daily water goal</Eyebrow>
          <View style={styles.stepper}>
            <Button title="−" variant="secondary" onPress={() => change({ waterGoalMl: Math.max(glass, t.waterGoalMl - glass) })} />
            <ThemedText style={styles.goal}>{formatWater(t.waterGoalMl, t.unit).toUpperCase()}</ThemedText>
            <Button title="+" variant="secondary" onPress={() => change({ waterGoalMl: t.waterGoalMl + glass })} />
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            Suggested: about {formatWater(suggested, t.unit)} from drinks a day
            {profile.body ? ` for ${profile.body.sex === 'male' ? 'men' : 'women'}` : ''}, from the National
            Academies. Drink more when you sweat or it’s hot.
          </ThemedText>
          {t.waterGoalMl !== suggested && (
            <Button title="Use the suggested amount" variant="ghost" onPress={() => change({ waterGoalMl: suggested })} />
          )}
          <View style={styles.row}>
            <View style={styles.flex}>
              <Choice label="oz" selected={t.unit === 'oz'} onPress={() => change({ unit: 'oz' })} />
            </View>
            <View style={styles.flex}>
              <Choice label="mL" selected={t.unit === 'ml'} onPress={() => change({ unit: 'ml' })} />
            </View>
          </View>
        </Card>
      )}

      {t.steps && (
        <Card>
          <Eyebrow>👟 Daily step goal</Eyebrow>
          <View style={styles.row}>
            {STEP_GOALS.map((g) => (
              <View key={g} style={styles.flex}>
                <Choice label={g.toLocaleString()} selected={t.stepGoal === g} onPress={() => change({ stepGoal: g })} />
              </View>
            ))}
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            A 2022 study of 15 groups of adults found the health benefit leveled off around 6,000–8,000 steps a day
            for people 60 and over, and 8,000–10,000 for younger adults.
          </ThemedText>
        </Card>
      )}

      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
      <Button title={busy ? 'Connecting…' : 'Save my tracking'} onPress={save} disabled={busy} />
      <Button title="About these numbers" variant="ghost" onPress={() => router.push('/nutrition-sources')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  frame: { borderWidth: 1, borderRadius: 20, padding: Spacing.three },
  headline: { ...Type.screenTitle, textAlign: 'center' },
  points: { gap: Spacing.three },
  point: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  tick: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  verse: { textAlign: 'center', fontStyle: 'italic' },
  choices: { gap: Spacing.two },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.three },
  goal: { ...Type.statSmall, flex: 1, textAlign: 'center' },
  row: { flexDirection: 'row', gap: Spacing.two },
});
