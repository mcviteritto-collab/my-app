import { router } from 'expo-router';
import { HandHeart, Headphones } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ExerciseDemo } from '@/components/exercise-demo';
import { GuidedWorkout } from '@/components/guided-workout';
import { Button, Card, Disclaimer, Eyebrow, HeroCard, Screen } from '@/components/kit';
import { LockedCard } from '@/components/locked-card';
import { ReminderPrompt } from '@/components/reminder-card';
import { ThemedText } from '@/components/themed-text';
import { VerseCard } from '@/components/verse-card';
import { CardRadius, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { demoFor } from '@/data/exercise-demos';
import { postWorkoutMoment, verseOfTheDay } from '@/data/faith';
import { useTheme } from '@/hooks/use-theme';
import { saveWorkoutToHealth } from '@/lib/health';
import { overloadLine } from '@/lib/overload';
import { canUse } from '@/lib/progress';
import { todayPlan, type Session } from '@/lib/today';
import { openExerciseVideo } from '@/lib/videos';

/**
 * The one screen for doing a workout, quick or Gym Split:
 * check off moves → log weights → finish → prayer → see tomorrow.
 */
export function WorkoutPlayer({ session }: { session: Session }) {
  const { profile, completeWorkout, logFaith, logLift } = useSession();
  const theme = useTheme();
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);
  const [startedAt] = useState(() => new Date());
  // Which move's animated demo is open (only one at a time, so videos don't pile up).
  const [showDemo, setShowDemo] = useState<string | null>(null);
  // Coach mode: one set at a time with the voice coach.
  const [coaching, setCoaching] = useState(false);

  const locked = !canUse(session, profile);
  const moment = postWorkoutMoment(profile.completed.length);
  const tomorrow = todayPlan(profile)?.tomorrow;
  const toggle = (key: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const finish = () => {
    for (const [move, value] of Object.entries(weights)) {
      const n = Number(value);
      if (n > 0) logLift(move, n);
    }
    completeWorkout(session.id);
    setFinished(true);
    if (profile.healthConnected) {
      // Fire and forget: shows up in the watch's activity history.
      void saveWorkoutToHealth({
        title: session.title,
        kind: /hiit/i.test(session.title) ? 'hiit' : session.kind !== 'quick' ? 'strength' : 'other',
        start: startedAt,
        end: new Date(),
      });
    }
  };

  const amen = () => {
    logFaith();
    router.back();
  };

  if (coaching) {
    return (
      <GuidedWorkout
        session={session}
        onMoveDone={(key) => setChecked((prev) => new Set(prev).add(key))}
        onFinish={() => setCoaching(false)}
        onClose={() => setCoaching(false)}
      />
    );
  }

  return (
    <Screen>
      <HeroCard
        goal={session.goal}
        emoji={session.emoji}
        eyebrow={session.eyebrow}
        title={session.title}
        meta={session.meta}
        tall
      />

      {session.rest ? (
        <>
          <Card>
            <ThemedText type="smallBold">Rest day</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              No training today. Muscles grow while you recover. Take a walk, stretch, drink water and get good sleep.
              Logging your prayer keeps your Grace Streak going.
            </ThemedText>
          </Card>
          <VerseCard verse={verseOfTheDay()} label="Sabbath rest" prayButton />
          {tomorrow && <TomorrowCard title={tomorrow.title} meta={tomorrow.eyebrow} />}
        </>
      ) : locked ? (
        <LockedCard what="workout" />
      ) : (
        <>
          {session.note ? (
            <Card style={{ backgroundColor: theme.accentSoft }}>
              <ThemedText type="smallBold">{session.note}</ThemedText>
            </Card>
          ) : null}
          <ThemedText type="small" themeColor="textSecondary">
            {session.intro} Tap a move to check it off.
          </ThemedText>
          {!finished && (
            <Button title="Coach me through it" icon={Headphones} onPress={() => setCoaching(true)} />
          )}

          {session.warmUp && (
            <Card>
              <ThemedText type="smallBold">Warm up first (2 min)</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                March in place, roll your shoulders and gently swing your legs.
              </ThemedText>
            </Card>
          )}

          {session.blocks.map((b, bi) => (
            <View key={`${b.label}-${bi}`} style={styles.block}>
              <Eyebrow>{b.label}</Eyebrow>
              {b.moves.map((mv, mi) => {
                const key = `${bi}-${mi}`;
                const isDone = checked.has(key);
                const last = profile.lifts[mv.name.toLowerCase()];
                const demo = demoFor(mv.name);
                return (
                  <Fragment key={key}>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isDone }}
                      onPress={() => toggle(key)}
                      style={[
                        styles.move,
                        {
                          backgroundColor: isDone ? theme.accentSoft : theme.backgroundElement,
                        },
                      ]}>
                      <ThemedText style={styles.check}>{isDone ? '✅' : '⬜'}</ThemedText>
                      <View style={styles.flex}>
                        <ThemedText type="smallBold" style={styles.moveName}>
                          {mv.name}
                        </ThemedText>
                        <ThemedText type="small" style={{ color: theme.accent }}>
                          {mv.amount}
                        </ThemedText>
                        {mv.tip ? (
                          <ThemedText type="small" themeColor="textSecondary">
                            {mv.tip}
                          </ThemedText>
                        ) : null}
                        {mv.trackWeight && last ? (
                          <ThemedText type="small" themeColor="textSecondary">
                            {overloadLine(last.weight)}
                          </ThemedText>
                        ) : null}
                      </View>
                      <View style={styles.side}>
                        {mv.trackWeight && (
                          <TextInput
                            accessibilityLabel={`Weight for ${mv.name} in pounds`}
                            value={weights[mv.name] ?? ''}
                            onChangeText={(t) =>
                              setWeights((w) => ({
                                ...w,
                                [mv.name]: t.replace(/[^0-9.]/g, ''),
                              }))
                            }
                            keyboardType="numeric"
                            placeholder={last ? String(last.weight) : 'lb'}
                            placeholderTextColor={theme.textSecondary}
                            style={[styles.weight, { color: theme.text, borderColor: theme.border }]}
                          />
                        )}
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={
                            demo && showDemo === key ? `Hide the ${mv.name} demo` : `Watch how to do ${mv.name}`
                          }
                          hitSlop={8}
                          // Plays the animated demo right here when we have one; otherwise a YouTube search.
                          onPress={() => (demo ? setShowDemo((s) => (s === key ? null : key)) : openExerciseVideo(mv))}
                          style={({ pressed }) => [
                            styles.watch,
                            { backgroundColor: theme.background },
                            pressed && styles.pressed,
                          ]}>
                          <ThemedText type="smallBold" style={{ color: theme.accent }}>
                            {demo && showDemo === key ? '✕' : '▶'}
                          </ThemedText>
                        </Pressable>
                      </View>
                    </Pressable>
                    {demo && showDemo === key && <ExerciseDemo demo={demo} name={mv.name} />}
                  </Fragment>
                );
              })}
              {b.note ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {b.note}
                </ThemedText>
              ) : null}
            </View>
          ))}

          {finished ? (
            <>
              <Card style={{ backgroundColor: theme.accentSoft }}>
                <ThemedText type="smallBold" style={styles.moveName}>
                  🎉 Workout logged! Great job showing up.
                </ThemedText>
                <Eyebrow icon={HandHeart}>A moment of thanks</Eyebrow>
                <ThemedText style={styles.prayer}>{moment.prayer}</ThemedText>
                <Eyebrow>Reflect</Eyebrow>
                <ThemedText type="small">{moment.prompt}</ThemedText>
                <Button title="Amen — done" onPress={amen} />
              </Card>
              <ReminderPrompt />
              {tomorrow && <TomorrowCard title={tomorrow.title} meta={tomorrow.eyebrow} />}
            </>
          ) : (
            <Button title="I finished this workout" onPress={finish} />
          )}
          <ThemedText type="small" themeColor="textSecondary">
            Stop if anything hurts (sharp pain, dizziness, chest pain). Feeling tired and a bit sore is normal.
            {session.kind === 'split' ? ' Use a spotter on heavy bench press and squats.' : ''}
          </ThemedText>
        </>
      )}
      <Disclaimer />
    </Screen>
  );
}

function TomorrowCard({ title, meta }: { title: string; meta: string }) {
  return (
    <Card>
      <Eyebrow>Tomorrow</Eyebrow>
      <ThemedText type="smallBold" style={styles.moveName}>
        {title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {meta}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: Spacing.two },
  move: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: CardRadius,
  },
  check: { fontSize: 20, lineHeight: 26 },
  flex: { flex: 1, gap: 2 },
  side: { alignItems: 'center', gap: Spacing.two },
  moveName: { fontSize: 16 },
  weight: {
    width: 64,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    fontSize: 15,
    fontWeight: 700,
    textAlign: 'center',
  },
  watch: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 8,
  },
  pressed: { opacity: 0.6 },
  prayer: { fontSize: 16, lineHeight: 24, fontStyle: 'italic' },
});
