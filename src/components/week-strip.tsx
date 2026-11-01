import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import type { Profile } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { activeDays, dayStatus, type DayStatus } from '@/lib/streak';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SPOKEN: Record<DayStatus, string> = {
  active: 'trained or prayed',
  grace: 'grace day',
  missed: 'no activity',
  today: 'today, nothing logged yet',
  future: 'upcoming',
};

/**
 * Monday–Sunday row. Today has a lime ring; the dot underneath shows what happened:
 * filled lime = trained or prayed, gold outline = a forgiven "grace" day, none = missed. Future days are dimmed.
 */
export function WeekStrip({ profile }: { profile: Profile }) {
  const theme = useTheme();
  const now = new Date();
  const todayIndex = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - todayIndex);

  const active = activeDays(profile);
  const days = LETTERS.map((letter, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return { letter, i, date, status: dayStatus(active, date, now) };
  });
  const anyGrace = days.some((d) => d.status === 'grace');

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {days.map(({ letter, i, date, status }) => {
          const isToday = i === todayIndex;
          return (
            <View
              key={i}
              style={[styles.day, status === 'future' && styles.dim]}
              accessible
              accessibilityLabel={`${DAY_NAMES[i]} ${date.getDate()}: ${SPOKEN[status]}`}>
              <ThemedText style={styles.letter} themeColor={isToday ? 'text' : 'textSecondary'}>
                {letter}
              </ThemedText>
              <View
                style={[
                  styles.circle,
                  { backgroundColor: theme.backgroundSelected },
                  isToday && { borderColor: theme.accent, borderWidth: 2 },
                ]}>
                <ThemedText style={styles.date}>{date.getDate()}</ThemedText>
              </View>
              <Marker status={status} />
            </View>
          );
        })}
      </View>

      <View style={styles.legend}>
        <LegendItem status="active" label="Trained or prayed" />
        {anyGrace && <LegendItem status="grace" label="Grace day" />}
      </View>
    </View>
  );
}

function Marker({ status }: { status: DayStatus }) {
  const theme = useTheme();
  if (status === 'active') return <View style={[styles.dot, { backgroundColor: theme.accent }]} />;
  // Grace days use the gold faith accent, so they read differently from active days at a glance.
  if (status === 'grace') return <View style={[styles.dot, styles.ring, { borderColor: theme.accentAlt }]} />;
  // Missed, today (not yet logged) and future days: no marker, just keep the space.
  return <View style={styles.dot} />;
}

function LegendItem({ status, label }: { status: DayStatus; label: string }) {
  return (
    <View style={styles.legendItem}>
      <Marker status={status} />
      <ThemedText themeColor="textSecondary" style={styles.legendText}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: Spacing.one + 2, flex: 1 },
  dim: { opacity: 0.4 },
  letter: Type.label,
  circle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  date: { ...Type.caption, fontWeight: 800 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  ring: { borderWidth: 1.5 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.three },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one + 2 },
  legendText: Type.caption,
});
