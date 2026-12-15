import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge, Button, Choice, Disclaimer, Eyebrow, Heading, HeroCard, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { WorkoutCard } from '@/components/workout-card';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { programDay, todayName } from '@/data/program';
import { recommendWorkouts } from '@/data/workouts';
import { daysRangeLabel, minutesRangeLabel } from '@/lib/answers';
import { canUse } from '@/lib/progress';
import { currentHerWeek, currentProgramWeek, currentQuickWeek, todayPlan, userTrack } from '@/lib/today';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function Workouts() {
  useMarkInteractive();
  const { profile, setTrack } = useSession();
  const workouts = recommendWorkouts(profile.answers);
  const a = profile.answers;
  const track = userTrack(profile);
  const week = currentProgramWeek(profile);
  const today = programDay(week, todayName());
  const quick = currentQuickWeek(profile);
  const next = track === 'quick' ? todayPlan(profile)?.today : undefined;
  const her = currentHerWeek(profile);
  const herToday = track === 'her' ? todayPlan(profile)?.today : undefined;

  return (
    <Screen tabs>
      <Heading
        title="Workouts for you"
        subtitle={a ? `Sorted for ${minutesRangeLabel(a)} sessions, ${daysRangeLabel(a)}.` : undefined}
      />

      <Eyebrow>Your plan (sets what Today shows)</Eyebrow>
      <View style={styles.tracks}>
        <View style={styles.flex}>
          <Choice
            label="4-Week Plan"
            detail="10–30 min, new each week"
            selected={track === 'quick'}
            onPress={() => setTrack('quick')}
          />
        </View>
        <View style={styles.flex}>
          <Choice
            label="Gym Split"
            detail="6 days a week, gym"
            selected={track === 'split'}
            onPress={() => setTrack('split')}
          />
        </View>
        <View style={styles.flex}>
          <Choice
            label="Her Strength"
            detail="3 days a week, for women"
            selected={track === 'her'}
            onPress={() => setTrack('her')}
          />
        </View>
      </View>

      <HeroCard
        goal="get-active"
        emoji="📅"
        eyebrow={`4-week plan · Week ${quick.week}${quick.cycle > 1 ? ` · Round ${quick.cycle}` : ''}`}
        title="4-Week Plan"
        meta={
          next
            ? next.rest
              ? 'This week’s workouts are done. Rest up!'
              : `Up next: ${next.title}`
            : 'Home, dumbbell or gym workouts that change every week'
        }
        onPress={() => router.push('/quick-plan')}>
        <Badge>{track === 'quick' ? '✓ Your plan' : a ? daysRangeLabel(a) : '3 days a week'}</Badge>
      </HeroCard>

      <HeroCard
        goal="build-muscle"
        emoji="🗓️"
        eyebrow={`4-week program · Week ${week}`}
        title="4-Week Gym Split"
        meta={today.rest ? `Today: ${today.day}, rest day` : `Today: ${today.title} (${today.focus})`}
        onPress={() => router.push('/gym-split')}>
        <Badge>{track === 'split' ? '✓ Your plan' : '6 days a week'}</Badge>
      </HeroCard>

      <HeroCard
        goal="build-muscle"
        emoji="🌸"
        eyebrow={`8-week program for women · Week ${her.week}${her.cycle > 1 ? ` · Round ${her.cycle}` : ''}`}
        title="Her Strength"
        meta={
          herToday
            ? herToday.rest
              ? 'Today: rest day'
              : `Today: ${herToday.title}`
            : 'Full-body dumbbell workouts that get a little harder every week'
        }
        onPress={() => router.push('/her-program')}>
        <Badge>{track === 'her' ? '✓ Your plan' : '3 days a week'}</Badge>
      </HeroCard>
      <Button title="🌸 Women’s fitness: training, plans and nutrition" variant="ghost" onPress={() => router.push('/women')} />

      <Eyebrow>Extra workouts, anytime</Eyebrow>
      {workouts.map((w, i) => (
        <WorkoutCard key={w.id} workout={w} locked={!canUse(w, profile)} bestMatch={i === 0} />
      ))}

      <ThemedText type="small" themeColor="textSecondary">
        Only showing workouts that match the equipment you have.
      </ThemedText>
      <Button title="Change my answers" variant="ghost" onPress={() => router.push('/edit-answers')} />
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tracks: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
});
