import { router } from 'expo-router';
import { Bell, Flame, Footprints, HandHeart } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, IconText } from '@/components/icon';
import { Button, Card, Eyebrow, HeroCard, Screen } from '@/components/kit';
import { WeighInCard } from '@/components/bulk-cards';
import { DanielFastCard } from '@/components/daniel-fast-card';
import { useTodaySteps } from '@/components/health-card';
import { ThemedText } from '@/components/themed-text';
import { VerseCard } from '@/components/verse-card';
import { WeekStrip } from '@/components/week-strip';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { verseOfTheDay } from '@/data/faith';
import { goalById } from '@/data/goals';
import { useTheme } from '@/hooks/use-theme';
import { workoutsThisWeek } from '@/lib/progress';
import { graceStreak, streakMessage } from '@/lib/streak';
import { todayPlan } from '@/lib/today';

const TIPS = [
  'Missed a day? No problem. Never miss two in a row.',
  'Drink a glass of water before every meal.',
  'A 10-minute walk after dinner helps digestion and sleep.',
  'Sore muscles are normal at first. Gentle movement helps.',
  'Progress photos beat the scale. Take one every 2 weeks.',
  'Sleep is part of training. Aim for 7–9 hours.',
  'Lay out your workout clothes the night before.',
];

export default function Today() {
  const { user, profile } = useSession();
  const theme = useTheme();
  const answers = profile.answers;
  const goal = answers ? goalById(answers.goal) : null;
  const done = workoutsThisWeek(profile);
  const target = answers?.daysPerWeek ?? 3;
  const plan = todayPlan(profile);
  const streak = graceStreak(profile);
  const steps = useTodaySteps(profile.healthConnected);
  const tip = TIPS[new Date().getDay() % TIPS.length];
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const openToday = () => plan && router.push({ pathname: '/workout/[id]', params: { id: plan.today.id } });

  return (
    <Screen tabs>
      <View style={styles.headerRow}>
        <View style={styles.header}>
          <Eyebrow>{dateLabel}</Eyebrow>
          <ThemedText style={styles.hello}>Let’s go, {user?.name ?? 'friend'}</ThemedText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reminders"
          onPress={() => router.push('/reminders')}
          style={({ pressed }) => [styles.bell, { backgroundColor: theme.backgroundElement }, pressed && styles.pressed]}>
          <Icon icon={Bell} size="large" />
          {profile.reminders?.on && <View style={[styles.bellDot, { backgroundColor: theme.accent }]} />}
        </Pressable>
      </View>

      <Card>
        <View style={styles.rowBetween}>
          <View>
            <Eyebrow>Grace Streak</Eyebrow>
            <IconText icon={Flame} size="large" color={theme.accent} style={styles.streak}>
              {streak.days} {streak.days === 1 ? 'day' : 'days'}
            </IconText>
          </View>
          <View style={styles.right}>
            <Eyebrow>Workouts this week</Eyebrow>
            <ThemedText style={styles.count}>
              {done}/{target}
            </ThemedText>
          </View>
        </View>
        <WeekStrip profile={profile} />
        <ThemedText type="small" themeColor={streak.onGrace ? 'text' : 'textSecondary'}>
          {streakMessage(streak)}
        </ThemedText>
        {steps !== null && (
          <IconText icon={Footprints} type="smallBold" color={theme.accent}>
            {steps.toLocaleString()} steps today
          </IconText>
        )}
      </Card>

      <VerseCard verse={verseOfTheDay()} prayButton />
      <DanielFastCard compact />
      <WeighInCard />

      {plan &&
        (plan.doneToday ? (
          <Card style={{ backgroundColor: theme.accentSoft }}>
            <Eyebrow>Today’s workout</Eyebrow>
            <ThemedText type="smallBold" style={styles.doneTitle}>
              ✅ {plan.today.title}: done!
            </ThemedText>
            <ThemedText type="small">
              Tomorrow: {plan.tomorrow.title} ({plan.tomorrow.eyebrow})
            </ThemedText>
          </Card>
        ) : plan.today.rest ? (
          <Card>
            <Eyebrow>Today</Eyebrow>
            <IconText icon={HandHeart} type="smallBold" style={styles.doneTitle}>
              Rest day
            </IconText>
            <ThemedText type="small" themeColor="textSecondary">
              Recover and spend time in the Word. Logging your prayer above keeps your streak. Tomorrow:{' '}
              {plan.tomorrow.title}.
            </ThemedText>
          </Card>
        ) : (
          <HeroCard
            goal={plan.today.goal}
            emoji={plan.today.emoji}
            eyebrow={`Today’s workout${plan.locked ? ' · 🔒 Plus' : ''}`}
            title={plan.today.title}
            meta={plan.today.kind === 'split' ? plan.today.eyebrow : plan.today.meta}
            // No onPress here: the card would become a button wrapping the button below, which web doesn't allow.
            tall>
            <View style={styles.heroButton}>
              <Button
                title={plan.locked ? 'Unlock this week' : 'Start workout'}
                variant="light"
                onPress={plan.locked ? () => router.push('/plans') : openToday}
              />
            </View>
          </HeroCard>
        ))}

      <Card>
        <Eyebrow>💡 Coach tip</Eyebrow>
        <ThemedText style={styles.tip}>{tip}</ThemedText>
        {goal && (
          <ThemedText type="small" themeColor="textSecondary">
            Your focus: {goal.emoji} {goal.title}
          </ThemedText>
        )}
      </Card>

      {profile.plan === 'free' && (
        <Button title="Unlock every workout & recipe" variant="secondary" onPress={() => router.push('/plans')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
  header: { flex: 1, gap: Spacing.one, marginTop: Spacing.two },
  bell: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.two },
  bellDot: { position: 'absolute', top: 10, right: 11, width: 9, height: 9, borderRadius: 5 },
  pressed: { opacity: 0.75 },
  hello: { fontSize: 32, lineHeight: 36, fontWeight: 900, textTransform: 'uppercase', letterSpacing: -0.5 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  streak: { fontSize: 28, lineHeight: 34, fontWeight: 900 },
  count: { fontSize: 20, lineHeight: 24, fontWeight: 900 },
  doneTitle: { fontSize: 18 },
  heroButton: { marginTop: Spacing.three },
  tip: { fontSize: 17, lineHeight: 24, fontWeight: 700 },
});
