import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Disclaimer, Eyebrow, HeroCard, Screen, WeekChips } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, PressedOpacity, Spacing, Type } from '@/constants/theme';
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
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function ProgramOverview() {
  useMarkInteractive();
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

      <WeekChips
        weeks={PROGRAM_WEEKS}
        value={week}
        onChange={(w) => setWeek(w as typeof week)}
        current={thisWeek}
        locked={(w) => w > 1 && profile.plan === 'free'}
      />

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
                borderColor: isToday ? theme.accent : theme.glassBorder,
              },
              pressed && styles.pressed,
            ]}>
            <ThemedText style={styles.dayEmoji}>{done ? '✅' : d.emoji}</ThemedText>
            <View style={styles.flex}>
              <Eyebrow>
                {d.day}
                {isToday ? ' · Today' : ''} · {d.focus}
              </Eyebrow>
              <ThemedText type="rowTitle">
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
        <ThemedText type="cardTitle">Program notes</ThemedText>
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
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: CardRadius,
    borderWidth: 1,
  },
  dayEmoji: Type.rowEmoji,
  flex: { flex: 1, gap: Spacing.half },
  note: { gap: Spacing.half, marginTop: Spacing.two },
  pressed: { opacity: PressedOpacity },
});
