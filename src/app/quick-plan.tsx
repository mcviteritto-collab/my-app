import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Disclaimer, Eyebrow, HeroCard, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import {
  QUICK_PLAN_INTRO,
  QUICK_PLAN_THEMES,
  QUICK_PLAN_WEEKS,
  quickPlanDay,
  quickPlanDayIsFree,
  quickPlanRounds,
  quickSlotsFor,
} from '@/data/quick-plan';
import { useTheme } from '@/hooks/use-theme';
import { daysRangeLabel, minutesRangeLabel, planDays } from '@/lib/answers';
import { canUse } from '@/lib/progress';
import { currentQuickWeek, quickSlotDoneThisWeek, todayPlan } from '@/lib/today';

const EQUIPMENT_LABEL = { none: 'No equipment', dumbbells: 'Dumbbells', gym: 'Gym' } as const;

export default function QuickPlanOverview() {
  const { profile } = useSession();
  const theme = useTheme();
  const { week: thisWeek, cycle } = currentQuickWeek(profile);
  const [week, setWeek] = useState<number>(thisWeek);
  const a = profile.answers;
  const equipment = a?.equipment ?? 'none';
  const days = planDays(a);
  const minutes = a?.minutes ?? 20;
  const nextId = todayPlan(profile)?.today.id;
  const themeOfWeek = QUICK_PLAN_THEMES[week as keyof typeof QUICK_PLAN_THEMES];

  return (
    <Screen>
      <HeroCard
        goal="get-active"
        emoji="🗓️"
        eyebrow={`${a ? daysRangeLabel(a) : '3 days a week'} · ${a ? minutesRangeLabel(a) : '20 min'} · ${EQUIPMENT_LABEL[equipment]}`}
        title={cycle > 1 ? `4-Week Plan · Round ${cycle}` : '4-Week Plan'}
        meta={QUICK_PLAN_INTRO}
        tall
      />

      <View style={styles.weeks}>
        {QUICK_PLAN_WEEKS.map((w) => {
          const selected = w === week;
          return (
            <Pressable
              key={w}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setWeek(w)}
              style={[styles.weekChip, { backgroundColor: selected ? theme.accent : theme.backgroundElement }]}>
              <ThemedText style={[styles.weekText, { color: selected ? theme.onAccent : theme.text }]}>
                {w === thisWeek ? '▸ ' : ''}Week {w}
                {w > 1 && profile.plan === 'free' ? ' 🔒' : ''}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        Week {week} · {themeOfWeek.name}: {themeOfWeek.text}
      </ThemedText>

      {quickSlotsFor(days).map((slot) => {
        const d = quickPlanDay(equipment, week, slot);
        if (!d) return null;
        const done = week === thisWeek && quickSlotDoneThisWeek(profile, week, slot);
        const isNext = week === thisWeek && d.id === nextId && !done;
        const locked = !canUse({ free: quickPlanDayIsFree(d) }, profile);
        const rounds = quickPlanRounds(d, minutes, cycle);
        return (
          <Pressable
            key={d.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/workout/[id]', params: { id: d.id } })}
            style={({ pressed }) => [
              styles.day,
              {
                backgroundColor: done ? theme.accentSoft : theme.backgroundElement,
                borderColor: isNext ? theme.accent : 'transparent',
              },
              pressed && styles.pressed,
            ]}>
            <ThemedText style={styles.dayEmoji}>{done ? '✅' : d.emoji}</ThemedText>
            <View style={styles.flex}>
              <Eyebrow>
                Workout {slot.toUpperCase()}
                {isNext ? ' · Up next' : ''} · {d.focus}
              </Eyebrow>
              <ThemedText type="smallBold" style={styles.dayTitle}>
                {d.title}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {d.moves.length} moves · {rounds} {rounds === 1 ? 'round' : 'rounds'}
                {locked ? ' · 🔒 Plus' : ''}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}

      <Card>
        <ThemedText type="smallBold">How it works</ThemedText>
        <View style={styles.note}>
          <Eyebrow>Your week</Eyebrow>
          <ThemedText type="small" themeColor="textSecondary">
            Do this week’s workouts on any days you like. A new week starts every Monday, and missed workouts don’t
            pile up.
          </ThemedText>
        </View>
        {QUICK_PLAN_WEEKS.map((w) => (
          <View key={w} style={styles.note}>
            <Eyebrow>
              Week {w} · {QUICK_PLAN_THEMES[w].name}
            </Eyebrow>
            <ThemedText type="small" themeColor="textSecondary">
              {QUICK_PLAN_THEMES[w].text}
            </ThemedText>
          </View>
        ))}
      </Card>
      <Button title="Change my days, minutes or equipment" variant="ghost" onPress={() => router.push('/edit-answers')} />
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  weeks: { flexDirection: 'row', gap: Spacing.two },
  weekChip: { flex: 1, alignItems: 'center', paddingVertical: Spacing.two, borderRadius: 8 },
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
