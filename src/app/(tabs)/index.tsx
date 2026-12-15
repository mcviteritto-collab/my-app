import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { Bell, Flame, Footprints, HandHeart, Lock, Menu, Play, Sparkles } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Icon, IconText } from '@/components/icon';
import { Button, Card, Eyebrow, GlassIconButton, Screen } from '@/components/kit';
import { WeighInCard } from '@/components/bulk-cards';
import { DanielFastCard } from '@/components/daniel-fast-card';
import { useTodaySteps } from '@/components/health-card';
import { ThemedText } from '@/components/themed-text';
import { VerseCard } from '@/components/verse-card';
import { WeekStrip } from '@/components/week-strip';
import { AccentGlow, CardRadius, PressedOpacity, Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { verseOfTheDay } from '@/data/faith';
import { goalById } from '@/data/goals';
import { useTheme } from '@/hooks/use-theme';
import { goalsOf } from '@/lib/answers';
import { workoutsThisWeek } from '@/lib/progress';
import { graceStreak, streakMessage } from '@/lib/streak';
import { todayPlan } from '@/lib/today';

const LOGO = require('../../../assets/images/brand/logo-mark.png');

const TIPS = [
  'Missed a day? No problem. Never miss two in a row.',
  'Drink a glass of water before every meal.',
  'A 10-minute walk after dinner helps digestion and sleep.',
  'Sore muscles are normal at first. Gentle movement helps.',
  'Progress photos beat the scale. Take one every 2 weeks.',
  'Sleep is part of training. Aim for 7–9 hours.',
  'Lay out your workout clothes the night before.',
];

/** Sections fade up one after another when the screen opens. */
const enter = (i: number) => FadeInDown.duration(450).delay(80 + i * 70);

export default function Today() {
  useMarkInteractive();
  const { user, profile } = useSession();
  const theme = useTheme();
  const answers = profile.answers;
  const goals = answers ? goalsOf(answers).map(goalById) : [];
  const done = workoutsThisWeek(profile);
  const target = answers?.daysPerWeek ?? 3;
  const plan = todayPlan(profile);
  const streak = graceStreak(profile);
  const steps = useTodaySteps(profile.healthConnected);
  const tip = TIPS[new Date().getDay() % TIPS.length];
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const openToday = () => plan && router.push({ pathname: '/workout/[id]', params: { id: plan.today.id } });
  const canStart = !!plan && !plan.doneToday && !plan.today.rest;
  const headline = plan?.doneToday
    ? 'Great work today.'
    : plan?.today.rest
      ? 'Rest and recharge today.'
      : 'Ready to train today?';

  // Shortcuts to things the app already does, like the quick prompts in the design.
  const quick: { label: string; onPress: () => void }[] = [
    ...(plan && canStart
      ? [
          {
            label: plan.locked ? 'Unlock this week’s workout' : 'Start today’s workout',
            onPress: plan.locked ? () => router.push('/plans') : openToday,
          },
        ]
      : []),
    { label: 'Log what I ate', onPress: () => router.push('/add-food') },
    { label: 'Plan my meal prep', onPress: () => router.push('/meals') },
    { label: 'Set a daily reminder', onPress: () => router.push('/reminders') },
    { label: '21-day Daniel Fast', onPress: () => router.push({ pathname: '/meals', params: { section: 'fast' } } as Href) },
  ];

  return (
    <Screen tabs>
      {/* Header: logo, welcome, round glass buttons */}
      <Animated.View entering={enter(0)} style={styles.headerRow}>
        <View style={[styles.avatar, { borderColor: theme.glassBorder, backgroundColor: theme.backgroundElement }]}>
          <Image source={LOGO} style={styles.logo} contentFit="contain" accessibilityLabel="Faith for Fitness" />
        </View>
        <View style={styles.welcome}>
          <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
            {user?.name ?? 'Friend'},
          </ThemedText>
          <ThemedText type="caption" numberOfLines={1} style={styles.welcomeBack}>
            Welcome back
          </ThemedText>
        </View>
        <GlassIconButton icon={Bell} label="Reminders" onPress={() => router.push('/reminders')} dot={!!profile.reminders?.on} />
        <GlassIconButton icon={Menu} label="Profile and settings" onPress={() => router.push('/profile')} />
      </Animated.View>

      {/* Big headline */}
      <Animated.View entering={enter(1)} style={styles.hero}>
        <Eyebrow>{dateLabel}</Eyebrow>
        <ThemedText style={styles.headline}>{headline}</ThemedText>
      </Animated.View>

      {/* Swipeable quick cards */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.quickScroll}
        contentContainerStyle={styles.quickRow}>
        {quick.map((q, i) => (
          <Animated.View key={q.label} entering={FadeInRight.duration(450).delay(200 + i * 80)}>
            <Pressable
              accessibilityRole="button"
              onPress={q.onPress}
              style={({ pressed }) => [
                styles.quickCard,
                { backgroundColor: theme.backgroundElement, borderColor: theme.glassBorder },
                pressed && styles.pressed,
              ]}>
              <Icon icon={Sparkles} color={theme.accent} />
              <ThemedText type="smallBold" numberOfLines={2}>
                {q.label}
              </ThemedText>
            </Pressable>
          </Animated.View>
        ))}
      </ScrollView>

      {/* Today's workout: large glass panel with a glowing Start button */}
      {plan && (
        <Animated.View entering={enter(3)}>
          <Card style={styles.panel}>
            {plan.doneToday ? (
              <>
                <Eyebrow>Today’s workout</Eyebrow>
                <ThemedText style={styles.panelTitle}>✅ {plan.today.title}: done!</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  Tomorrow: {plan.tomorrow.title} ({plan.tomorrow.eyebrow})
                </ThemedText>
              </>
            ) : plan.today.rest ? (
              <>
                <Eyebrow>Today</Eyebrow>
                <IconText icon={HandHeart} style={styles.panelTitle}>
                  Rest day
                </IconText>
                <ThemedText type="caption" themeColor="textSecondary">
                  Recover and spend time in the Word. Logging your prayer below keeps your streak. Tomorrow:{' '}
                  {plan.tomorrow.title}.
                </ThemedText>
              </>
            ) : (
              <View style={styles.panelRow}>
                <View style={styles.flex}>
                  <Eyebrow>{plan.locked ? 'Today’s workout · Plus' : 'Today’s workout'}</Eyebrow>
                  <ThemedText style={styles.panelTitle}>
                    {plan.today.emoji} {plan.today.title}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {plan.today.kind !== 'quick' ? plan.today.eyebrow : plan.today.meta}
                  </ThemedText>
                </View>
                <StartButton locked={plan.locked} onPress={plan.locked ? () => router.push('/plans') : openToday} />
              </View>
            )}
          </Card>
        </Animated.View>
      )}

      {/* Grace Streak */}
      <Animated.View entering={enter(4)}>
        <Card>
          <View style={styles.rowBetween}>
            <View>
              <Eyebrow>Grace Streak</Eyebrow>
              <IconText icon={Flame} size="large" color={theme.accent} style={styles.stat}>
                {streak.days} {streak.days === 1 ? 'day' : 'days'}
              </IconText>
            </View>
            <View style={styles.right}>
              <Eyebrow>This week</Eyebrow>
              <ThemedText style={styles.stat}>
                {done}/{target}
              </ThemedText>
            </View>
          </View>
          <WeekStrip profile={profile} />
          <ThemedText type="caption" themeColor={streak.onGrace ? 'text' : 'textSecondary'}>
            {streakMessage(streak)}
          </ThemedText>
          {steps !== null && (
            <IconText icon={Footprints} type="smallBold" color={theme.accent}>
              {steps.toLocaleString()} steps today
            </IconText>
          )}
        </Card>
      </Animated.View>

      <Animated.View entering={enter(5)} style={styles.stack}>
        <VerseCard verse={verseOfTheDay()} prayButton />
        <DanielFastCard compact />
        <WeighInCard />
        <Card>
          <Eyebrow>💡 Coach tip</Eyebrow>
          <ThemedText style={styles.tip}>{tip}</ThemedText>
          {goals.length > 0 && (
            <ThemedText type="caption" themeColor="textSecondary">
              Your focus: {goals.map((g) => `${g.emoji} ${g.title}`).join(' · ')}
            </ThemedText>
          )}
        </Card>
        {profile.plan === 'free' && (
          <Button title="Unlock every workout & recipe" variant="secondary" onPress={() => router.push('/plans')} />
        )}
      </Animated.View>
    </Screen>
  );
}

/** Square-cornered accent button with a soft glow that gently "breathes". */
function StartButton({ locked, onPress }: { locked: boolean; onPress: () => void }) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(withSequence(withTiming(1.06, { duration: 1100 }), withTiming(1, { duration: 1100 })), -1);
  }, [scale]);
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={pulse}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={locked ? 'Unlock this workout' : 'Start workout'}
        onPress={onPress}
        style={({ pressed }) => [
          styles.start,
          { backgroundColor: theme.accent, boxShadow: AccentGlow },
          pressed && styles.pressed,
        ]}>
        <Icon icon={locked ? Lock : Play} size="large" color={theme.onAccent} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stack: { gap: Spacing.three },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: Spacing.two },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: { width: 26, height: 26 },
  welcome: { flex: 1, marginLeft: Spacing.one },
  welcomeBack: { fontWeight: 600 },
  hero: { gap: Spacing.two, marginTop: Spacing.five, marginBottom: Spacing.one },
  headline: { ...Type.screenTitle, fontSize: 48, lineHeight: 54 },
  // The row runs edge to edge, so cards slide in from the screen's side.
  quickScroll: { marginHorizontal: -Spacing.three },
  quickRow: { paddingHorizontal: Spacing.three, gap: Spacing.two + 2 },
  quickCard: {
    width: 148,
    height: 112,
    borderRadius: CardRadius,
    borderWidth: 1,
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  pressed: { opacity: PressedOpacity },
  panel: { padding: Spacing.four, gap: Spacing.two },
  panelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  panelTitle: { ...Type.cardTitle, fontSize: 22, lineHeight: 28 },
  start: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  stat: Type.stat,
  tip: Type.cardTitle,
});
