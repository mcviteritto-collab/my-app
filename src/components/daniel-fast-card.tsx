import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { HandHeart, Wheat } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconText } from '@/components/icon';
import { Button, Card, Eyebrow, PressableCard, ProgressBar } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { DANIEL_FAST_AVOID, DANIEL_FAST_DAYS, DANIEL_FAST_EAT, DANIEL_FAST_LENGTH, readingUrl } from '@/data/daniel-fast';
import type { Profile } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { daysSince } from '@/lib/dates';

/** Day 1–21 of the fast, past 21 when finished, or null if not fasting. */
export function fastDay(profile: Profile) {
  return profile.danielFast ? daysSince(profile.danielFast.start) + 1 : null;
}

/** Full card for the Meals tab's Daniel Fast section; `compact` is a one-line link for Today. */
export function DanielFastCard({ compact = false }: { compact?: boolean }) {
  const { profile, startDanielFast, endDanielFast } = useSession();
  const theme = useTheme();
  const [showRules, setShowRules] = useState(false);
  const day = fastDay(profile);

  if (compact) {
    if (!day || day > DANIEL_FAST_LENGTH) return null;
    const reading = DANIEL_FAST_DAYS[day - 1];
    return (
      <PressableCard onPress={() => router.push({ pathname: '/meals', params: { section: 'fast' } })}>
        <Eyebrow icon={Wheat}>
          Daniel Fast · Day {day} of {DANIEL_FAST_LENGTH}
        </Eyebrow>
        <ThemedText type="smallBold">
          {reading.focus}: read {reading.ref}
        </ThemedText>
        <ProgressBar value={day / DANIEL_FAST_LENGTH} />
      </PressableCard>
    );
  }

  const rules = (
    <>
      <Button
        title={showRules ? 'Hide what to eat' : 'What can I eat?'}
        variant="ghost"
        onPress={() => setShowRules((s) => !s)}
      />
      {showRules && (
        <View style={styles.rules}>
          <Eyebrow>✅ Eat</Eyebrow>
          {DANIEL_FAST_EAT.map((t) => (
            <ThemedText key={t} type="small">
              • {t}
            </ThemedText>
          ))}
          <Eyebrow>🚫 Skip</Eyebrow>
          {DANIEL_FAST_AVOID.map((t) => (
            <ThemedText key={t} type="small">
              • {t}
            </ThemedText>
          ))}
        </View>
      )}
      <ThemedText type="small" themeColor="textSecondary">
        Talk to your doctor before fasting if you’re pregnant, diabetic, on medication or have had an eating disorder.
      </ThemedText>
    </>
  );

  if (!day) {
    return (
      <Card>
        <Eyebrow icon={Wheat}>21-day Daniel Fast</Eyebrow>
        <ThemedText style={styles.title}>Fast like Daniel</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Daniel ate only vegetables and water and came out healthier (Daniel 1:12–15). For 21 days: plant-based meal
          prep, a daily Bible reading and a prayer focus.
        </ThemedText>
        <Button title="Start the Daniel Fast" onPress={startDanielFast} />
        {rules}
      </Card>
    );
  }

  if (day > DANIEL_FAST_LENGTH) {
    return (
      <Card style={{ backgroundColor: theme.accentSoft }}>
        <Eyebrow icon={Wheat}>Daniel Fast</Eyebrow>
        <ThemedText style={styles.title}>🎉 You finished all 21 days!</ThemedText>
        <ThemedText type="small">
          Well done, good and faithful servant. Keep the habits that helped you most.
        </ThemedText>
        <Button title="Close the fast" variant="secondary" onPress={endDanielFast} />
      </Card>
    );
  }

  const reading = DANIEL_FAST_DAYS[day - 1];
  return (
    <Card>
      <Eyebrow icon={Wheat}>
        Daniel Fast · Day {day} of {DANIEL_FAST_LENGTH}
      </Eyebrow>
      <ProgressBar value={day / DANIEL_FAST_LENGTH} />
      <ThemedText style={styles.title}>{reading.focus}</ThemedText>
      <ThemedText type="smallBold" style={{ color: theme.accent }}>
        Today’s reading: {reading.ref} (KJV)
      </ThemedText>
      <IconText icon={HandHeart} multiline style={styles.prayer}>
        {reading.prayer}
      </IconText>
      <Button
        title={`📖 Read ${reading.ref}`}
        variant="secondary"
        onPress={() => WebBrowser.openBrowserAsync(readingUrl(reading.ref))}
      />
      {rules}
      <Button title="End the fast early" variant="ghost" onPress={endDanielFast} />
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, lineHeight: 26, fontWeight: 900 },
  prayer: { fontSize: 16, lineHeight: 24, fontStyle: 'italic' },
  rules: { gap: Spacing.one },
});
