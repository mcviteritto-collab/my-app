import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Profile } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { dayKey } from '@/lib/dates';
import { activeDays } from '@/lib/streak';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Monday–Sunday row: today is outlined, days with a workout or prayer logged are filled in. */
export function WeekStrip({ profile }: { profile: Profile }) {
  const theme = useTheme();
  const now = new Date();
  const todayIndex = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - todayIndex);

  const active = activeDays(profile);

  return (
    <View style={styles.row}>
      {LETTERS.map((letter, i) => {
        const isToday = i === todayIndex;
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        const done = active.has(dayKey(date));
        return (
          <View key={i} style={styles.day}>
            <ThemedText style={styles.letter} themeColor={isToday ? 'text' : 'textSecondary'}>
              {letter}
            </ThemedText>
            <View
              style={[
                styles.circle,
                { backgroundColor: done ? theme.accent : theme.backgroundElement },
                isToday && !done && { borderColor: theme.accent, borderWidth: 2 },
              ]}>
              <ThemedText style={[styles.date, done && { color: theme.onAccent }]}>
                {done ? '✓' : date.getDate()}
              </ThemedText>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: Spacing.one, flex: 1 },
  letter: { fontSize: 12, lineHeight: 16, fontWeight: 800 },
  circle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  date: { fontSize: 14, lineHeight: 18, fontWeight: 800 },
});
