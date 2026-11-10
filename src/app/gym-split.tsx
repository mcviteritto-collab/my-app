import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Disclaimer, Eyebrow, HeroCard, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import {
  PROGRAM_HOW_TO,
  PROGRAM_INTRO,
  PROGRAM_NOTES,
  PROGRAM_WEEKS,
  moveCount,
  programDayIsFree,
  programWeek,
  todayName,
} from '@/data/program';
import { useTheme } from '@/hooks/use-theme';
import { canUse } from '@/lib/progress';
import { currentProgramWeek, doneThisWeek } from '@/lib/today';

export default function ProgramOverview() {
  const { profile } = useSession();
  const theme = useTheme();
  const thisWeek = currentProgramWeek(profile);
  const [week, setWeek] = useState(thisWeek);
  const today = todayName();

  return (
    <Screen>
      <HeroCard
        goal="build-muscle"
        emoji="🗓️"
        eyebrow="6 days a week · 4 weeks · Gym"
        title="4-Week Gym Split"
        meta={PROGRAM_INTRO}
        tall
      />
      <ThemedText type="small" themeColor="textSecondary">
        {PROGRAM_HOW_TO}
      </ThemedText>

      <View style={styles.weeks}>
        {PROGRAM_WEEKS.map((w) => {
          const selected = w === week;
          return (
            <Pressable
              key={w}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setWeek(w)}
              style={[
                styles.weekChip,
                { backgroundColor: selected ? theme.accent : theme.backgroundElement },
              ]}>
              <ThemedText style={[styles.weekText, { color: selected ? theme.onAccent : theme.text }]}>
                {w === thisWeek ? '▸ ' : ''}Week {w}
                {w > 1 && profile.plan === 'free' ? ' 🔒' : ''}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {programWeek(week).map((d) => {
        const done = week === thisWeek && doneThisWeek(profile, d.id);
        const locked = !canUse({ free: programDayIsFree(d) }, profile);
        const isToday = week === thisWeek && d.day === today;
        return (
          <Pressable
            key={d.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/program/[id]', params: { id: d.id } })}
            style={({ pressed }) => [
              styles.day,
              {
                backgroundColor: done ? theme.accentSoft : theme.backgroundElement,
                borderColor: isToday ? theme.accent : 'transparent',
              },
              pressed && styles.pressed,
            ]}>
            <ThemedText style={styles.dayEmoji}>{done ? '✅' : d.emoji}</ThemedText>
            <View style={styles.flex}>
              <Eyebrow>
                {d.day}
                {isToday ? ' · Today' : ''} · {d.focus}
              </Eyebrow>
              <ThemedText type="smallBold" style={styles.dayTitle}>
                {d.title}
              </ThemedText>
              {!d.rest && (
                <ThemedText type="small" themeColor="textSecondary">
                  {d.blocks.length} blocks · {moveCount(d)} moves{locked ? ' · 🔒 Plus' : ''}
                </ThemedText>
              )}
            </View>
          </Pressable>
        );
      })}

      <Card>
        <ThemedText type="smallBold">Program notes</ThemedText>
        {PROGRAM_NOTES.map((n) => (
          <View key={n.title} style={styles.note}>
            <Eyebrow>{n.title}</Eyebrow>
            <ThemedText type="small" themeColor="textSecondary">
              {n.text}
            </ThemedText>
          </View>
        ))}
      </Card>
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  weeks: { flexDirection: 'row', gap: Spacing.two },
  weekChip: { flex: 1, alignItems: 'center', paddingVertical: Spacing.two, borderRadius: 999 },
  weekText: { fontSize: 13, fontWeight: 800 },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: CardRadius,
    borderWidth: 2,
  },
  dayEmoji: { fontSize: 26, lineHeight: 32 },
  dayTitle: { fontSize: 16 },
  flex: { flex: 1, gap: 2 },
  note: { gap: 2, marginTop: Spacing.two },
  pressed: { opacity: 0.6 },
});
