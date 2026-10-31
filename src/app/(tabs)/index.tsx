import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Eyebrow, HeroCard, PressableCard, Screen } from '@/components/kit';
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
import { recommendMealPlans } from '@/data/meals';
import { useTheme } from '@/hooks/use-theme';
import { weekRecipes } from '@/lib/grocery';
import { canUse, workoutsThisWeek } from '@/lib/progress';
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
  const meal = recommendMealPlans(answers?.goal).find((m) => canUse(m, profile));
  const myMeals = weekRecipes(profile.mealPrep);
  const tip = TIPS[new Date().getDay() % TIPS.length];
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const openToday = () => plan && router.push({ pathname: '/workout/[id]', params: { id: plan.today.id } });

  return (
    <Screen tabs>
      <View style={styles.header}>
        <Eyebrow>{dateLabel}</Eyebrow>
        <ThemedText style={styles.hello}>Let’s go, {user?.name ?? 'friend'}</ThemedText>
      </View>

      <Card>
        <View style={styles.rowBetween}>
          <View>
            <Eyebrow>Grace Streak</Eyebrow>
            <ThemedText style={[styles.streak, { color: theme.accent }]}>
              🔥 {streak.days} {streak.days === 1 ? 'day' : 'days'}
            </ThemedText>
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
          <ThemedText type="smallBold" style={{ color: theme.accent }}>
            👟 {steps.toLocaleString()} steps today
          </ThemedText>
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
            <ThemedText type="smallBold" style={styles.doneTitle}>
              🙏 Rest day
            </ThemedText>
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

      <Eyebrow>Meal prep this week</Eyebrow>
      {myMeals.length ? (
        <PressableCard onPress={() => router.push('/meals')}>
          {myMeals.map((r) => (
            <View key={r.id} style={styles.mealRow}>
              <ThemedText style={styles.mealEmoji}>{r.emoji}</ThemedText>
              <View style={styles.flex}>
                <Eyebrow>{r.slot}</Eyebrow>
                <ThemedText type="smallBold">{r.name}</ThemedText>
              </View>
            </View>
          ))}
          <ThemedText type="small" style={{ color: theme.accent }}>
            Grocery list & prep day →
          </ThemedText>
        </PressableCard>
      ) : (
        meal && (
          <HeroCard
            goal={meal.goals[0]}
            emoji={meal.emoji}
            eyebrow="Try this plan"
            title={meal.title}
            meta={meal.summary}
            onPress={() => router.push({ pathname: '/meal/[id]', params: { id: meal.id } })}
          />
        )
      )}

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
  header: { gap: Spacing.one, marginTop: Spacing.two },
  hello: { fontSize: 32, lineHeight: 36, fontWeight: 900, textTransform: 'uppercase', letterSpacing: -0.5 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  streak: { fontSize: 28, lineHeight: 34, fontWeight: 900 },
  count: { fontSize: 20, lineHeight: 24, fontWeight: 900 },
  doneTitle: { fontSize: 18 },
  heroButton: { marginTop: Spacing.three },
  mealRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: 2 },
  mealEmoji: { fontSize: 26, lineHeight: 32 },
  flex: { flex: 1 },
  tip: { fontSize: 17, lineHeight: 24, fontWeight: 700 },
});
