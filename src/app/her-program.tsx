import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Disclaimer, Eyebrow, HeroCard, Screen, WeekChips } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, PressedOpacity, Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { HER_HOW_TO, HER_INTRO, HER_PHASES, HER_WEEKS, herDayIsFree, herWeek } from '@/data/her-program';
import { todayName } from '@/data/program';
import { useTheme } from '@/hooks/use-theme';
import { canUse } from '@/lib/progress';
import { currentHerWeek, doneThisWeek, userTrack } from '@/lib/today';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

/** Her Strength: the women's 8-week program, week by week. */
export default function HerProgram() {
  useMarkInteractive();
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

      <WeekChips
        weeks={HER_WEEKS}
        value={week}
        onChange={(w) => setWeek(w as typeof week)}
        current={thisWeek}
        locked={(w) => w > 1 && profile.plan === 'free'}
      />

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
        <ThemedText type="cardTitle">📈 How you get stronger</ThemedText>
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
