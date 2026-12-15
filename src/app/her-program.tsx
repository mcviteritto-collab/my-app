import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Disclaimer, Eyebrow, HeroCard, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { HER_HOW_TO, HER_INTRO, HER_PHASES, HER_WEEKS, herDayIsFree, herWeek } from '@/data/her-program';
import { todayName } from '@/data/program';
import { useTheme } from '@/hooks/use-theme';
import { canUse } from '@/lib/progress';
import { currentHerWeek, doneThisWeek, userTrack } from '@/lib/today';

/** Her Strength: the women's 8-week program, week by week. */
export default function HerProgram() {
  const { profile, setTrack } = useSession();
  const theme = useTheme();
  const { week: thisWeek, cycle } = currentHerWeek(profile);
  const [week, setWeek] = useState(thisWeek);
  const today = todayName();
  const isMine = userTrack(profile) === 'her';

  return (
    <Screen>
      <HeroCard
        goal="build-muscle"
        emoji="🌸"
        eyebrow={`3 days a week · 8 weeks · Dumbbells${cycle > 1 ? ` · Round ${cycle}` : ''}`}
        title="Her Strength"
        meta={HER_INTRO}
        tall>
        {isMine && <Badge>✓ Your plan</Badge>}
      </HeroCard>
      {!isMine && <Button title="Make Her Strength my plan" onPress={() => setTrack('her')} />}
      <ThemedText type="small" themeColor="textSecondary">
        {HER_HOW_TO}
      </ThemedText>

      <View style={styles.weeks}>
        {HER_WEEKS.map((w) => {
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

      {herWeek(week).map((d) => {
        const done = week === thisWeek && doneThisWeek(profile, d.id);
        const locked = !canUse({ free: herDayIsFree(d) }, profile);
        const isToday = week === thisWeek && d.day === today;
        const main = d.blocks.find((b) => b.label === 'Pair 1')?.moves[0]?.amount;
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
              <ThemedText type="small" themeColor="textSecondary">
                Main lifts {main}
                {locked ? ' · 🔒 Plus' : ''}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
      <ThemedText type="small" themeColor="textSecondary">
        Tuesday, Thursday and the weekend are rest days. A walk is a great extra.
      </ThemedText>

      <Card>
        <ThemedText type="smallBold">📈 How you get stronger</ThemedText>
        {HER_PHASES.map((p) => (
          <View key={p.weeks} style={styles.note}>
            <Eyebrow>
              Weeks {p.weeks} · {p.title}
            </Eyebrow>
            <ThemedText type="small" themeColor="textSecondary">
              {p.text}
            </ThemedText>
          </View>
        ))}
        <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
          Log your weights as you go. When you get every rep with good form, the app suggests a little more
          weight next time (about 5%), or a couple more reps when the next dumbbell up is too big a jump. This
          follows the American College of Sports Medicine’s advice on progressive overload.
        </ThemedText>
        <Button title="See our sources" variant="ghost" onPress={() => router.push('/nutrition-sources')} />
      </Card>
      <ThemedText type="small" themeColor="textSecondary">
        Pregnant, just had a baby, or have an injury? Check with your doctor before starting a new strength program.
      </ThemedText>
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  weeks: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  weekChip: { width: '23%', alignItems: 'center', paddingVertical: Spacing.two, borderRadius: 8 },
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
