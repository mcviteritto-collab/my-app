import { useKeepAwake } from 'expo-keep-awake';
import { Pause, Play, SkipForward, Volume2, VolumeX, X } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Eyebrow, ProgressBar, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, PressedOpacity, Spacing } from '@/constants/theme';
import { FIXED, lines } from '@/data/coach-script';
import { useTheme } from '@/hooks/use-theme';
import { buildCoachPlan, type CoachStep, type WorkStep } from '@/lib/coach-plan';
import * as coach from '@/lib/coach-voice';
import type { Session } from '@/lib/today';

/** Seconds to get into position before a timed move starts. */
const LEAD = 5;

/**
 * Coach mode: one set at a time, with a set counter, rest timer and the coach's voice.
 * Reps: the member taps "Set done". Timed moves and rests count down and move on by themselves.
 */

/** Seconds of "get ready" before a timed set starts the clock. */
function leadOf(step: CoachStep | undefined) {
  return step?.kind === 'work' && step.target.kind === 'time' ? LEAD : 0;
}

export function GuidedWorkout({
  session,
  onMoveDone,
  onFinish,
  onClose,
}: {
  session: Session;
  /** A move's last set is done: check it off on the workout screen. */
  onMoveDone: (moveKey: string) => void;
  /** Every step done. */
  onFinish: () => void;
  /** Left coach mode early. */
  onClose: () => void;
}) {
  useKeepAwake();
  const theme = useTheme();
  const plan = useMemo(() => buildCoachPlan(session), [session]);
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(() => -leadOf(plan[0]));
  const [paused, setPaused] = useState(false);
  const [muted, setMutedState] = useState(coach.isMuted());
  const [finished, setFinished] = useState(false);

  // Time keeping from the clock, so the timer stays right if the phone sleeps for a moment.
  const zeroAt = useRef(Date.now());
  const pausedAt = useRef<number | null>(null);
  const prevElapsed = useRef(-Infinity);

  const step: CoachStep | undefined = plan[index];
  const nextWork = plan.slice(index + 1).find((s): s is WorkStep => s.kind === 'work');
  const lead = leadOf(step);

  // Start each step: reset the clock and say its intro.
  useEffect(() => {
    if (!step || finished) return;
    zeroAt.current = Date.now() + lead * 1000;
    prevElapsed.current = -Infinity;
    if (step.kind === 'work') {
      coach.say(...(index === 0 ? [FIXED.start] : []), ...step.intro);
      if (step.target.kind === 'reps') coach.say(coach.pick('go'));
    } else {
      coach.say(lines.rest(step.seconds));
    }
    // Only when the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, finished]);

  // Leaving coach mode: stop talking and let music go back to full volume.
  useEffect(() => () => void coach.release(), []);

  // The clock.
  useEffect(() => {
    if (paused || finished) return;
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - zeroAt.current) / 1000));
    }, 250);
    return () => clearInterval(id);
  }, [paused, finished]);

  // What the coach says as time passes, and moving on when time is up.
  useEffect(() => {
    if (!step || finished || paused) return;
    const prev = prevElapsed.current;
    prevElapsed.current = elapsed;
    const crossed = (t: number) => prev < t && elapsed >= t;

    if (step.kind === 'work' && step.target.kind === 'time') {
      const { seconds, switchAt } = step.target;
      if (crossed(0)) coach.say(coach.pick('go'));
      if (switchAt && crossed(switchAt)) coach.say(FIXED.switchSides);
      else if (!switchAt && seconds >= 40 && crossed(Math.floor(seconds / 2))) coach.say(FIXED.halfway);
      if (seconds >= 300) {
        for (let t = 300; t < seconds - 60; t += 300) if (crossed(t)) coach.say(coach.pick('push'));
      }
      if (seconds >= 180 && crossed(seconds - 60)) coach.say(FIXED.oneMinuteLeft);
      if (seconds >= 20 && crossed(seconds - 10)) coach.say(FIXED.tenLeft);
      if (seconds >= 6 && crossed(seconds - 3)) coach.say(FIXED.countdown);
      if (crossed(seconds)) next(true);
    } else if (step.kind === 'work') {
      if (crossed(15) || crossed(35)) coach.say(coach.pick('push'));
    } else {
      if (step.seconds >= 45 && crossed(5)) coach.say(coach.pick('verse'));
      if (step.seconds >= 20 && crossed(step.seconds - 10)) coach.say(FIXED.getReady);
      if (crossed(step.seconds)) next();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed]);

  /** Finish the current step and go to the next one. */
  function next(timeUp = false) {
    if (!step) return;
    const upcoming = plan[index + 1];
    if (step.kind === 'work') {
      if (step.lastOfMove && step.moveKey !== 'warm-up') onMoveDone(step.moveKey);
      if (timeUp) coach.say(FIXED.timeUp);
      // Supersets go straight on; otherwise praise the set before the rest.
      if (upcoming?.kind !== 'work') coach.say(coach.pick(step.lastOfMove ? 'moveDone' : 'setDone'));
    } else {
      coach.stop();
    }
    if (!upcoming) {
      coach.say(FIXED.complete);
      setFinished(true);
      return;
    }
    setElapsed(-leadOf(upcoming));
    setIndex(index + 1);
  }

  function togglePause() {
    if (paused) {
      // Shift the clock by however long we were paused.
      if (pausedAt.current) zeroAt.current += Date.now() - pausedAt.current;
      pausedAt.current = null;
      setPaused(false);
      coach.say(FIXED.resumed);
    } else {
      pausedAt.current = Date.now();
      setPaused(true);
      coach.stop();
      coach.say(FIXED.paused);
    }
  }

  function toggleMute() {
    coach.setMuted(!muted);
    setMutedState(!muted);
  }

  const done = plan.filter((s) => s.kind === 'work').length;
  const doneSoFar = plan.slice(0, index).filter((s) => s.kind === 'work').length;

  if (finished || !step) {
    return (
      <Screen>
        <Card style={{ backgroundColor: theme.accentSoft }}>
          <ThemedText type="cardTitle">🎉 Every set done</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            All your moves are checked off. Log your weights if you like, then tap “I finished this workout”.
          </ThemedText>
          <Button title="Back to my workout" onPress={onFinish} />
        </Card>
      </Screen>
    );
  }

  const isWork = step.kind === 'work';
  const timed = isWork ? step.target.kind === 'time' : true;
  const total = isWork ? (step.target.kind === 'time' ? step.target.seconds : 0) : step.seconds;
  const remaining = Math.max(0, total - Math.max(0, elapsed));

  return (
    <Screen>
      <View style={styles.topRow}>
        <Eyebrow>{isWork ? step.block : 'Rest'}</Eyebrow>
        <View style={styles.icons}>
          <IconButton label={muted ? 'Turn the coach voice on' : 'Turn the coach voice off'} onPress={toggleMute}>
            {muted ? <VolumeX size={20} color={theme.text} /> : <Volume2 size={20} color={theme.text} />}
          </IconButton>
          <IconButton label="Leave coach mode" onPress={onClose}>
            <X size={20} color={theme.text} />
          </IconButton>
        </View>
      </View>

      <ProgressBar value={done ? doneSoFar / done : 0} />

      <Card>
        {isWork ? (
          <>
            <ThemedText type="screenTitle">{step.move.name}</ThemedText>
            {step.of > 1 && (
              <ThemedText type="cardTitle" style={{ color: theme.accent }}>
                {step.set === step.of
                  ? `Final ${step.unit}`
                  : `${step.unit === 'set' ? 'Set' : 'Round'} ${step.set} of ${step.of}`}
              </ThemedText>
            )}
            <ThemedText type="body">{step.target.label}</ThemedText>
            {step.move.tip ? (
              <ThemedText type="small" themeColor="textSecondary">
                {step.move.tip}
              </ThemedText>
            ) : null}
          </>
        ) : (
          <>
            <ThemedText type="screenTitle">Rest</ThemedText>
            {nextWork && (
              <ThemedText type="small" themeColor="textSecondary">
                Up next: {nextWork.move.name}
                {nextWork.of > 1 ? ` · ${nextWork.unit} ${nextWork.set} of ${nextWork.of}` : ''}
              </ThemedText>
            )}
          </>
        )}

        {timed && (
          <View style={[styles.clock, { backgroundColor: theme.backgroundSelected }]}>
            {elapsed < 0 ? (
              <>
                <ThemedText type="label" themeColor="textSecondary">
                  Get set
                </ThemedText>
                <ThemedText style={[styles.clockText, { color: theme.text }]}>{-elapsed}</ThemedText>
              </>
            ) : (
              <ThemedText style={[styles.clockText, { color: isWork ? theme.accent : theme.accentAlt }]}>
                {clock(remaining)}
              </ThemedText>
            )}
          </View>
        )}
      </Card>

      {isWork && step.target.kind === 'reps' ? (
        <Button title="Set done" onPress={() => next()} />
      ) : (
        <Button
          title={isWork ? 'Skip to the next step' : 'Skip rest'}
          icon={SkipForward}
          variant="secondary"
          onPress={() => next()}
        />
      )}
      <Button title={paused ? 'Resume' : 'Pause'} icon={paused ? Play : Pause} variant="ghost" onPress={togglePause} />
    </Screen>
  );
}

function IconButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: theme.backgroundElement }, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icons: { flexDirection: 'row', gap: Spacing.two },
  iconButton: { padding: Spacing.two, borderRadius: 999 },
  pressed: { opacity: PressedOpacity },
  clock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.four,
    borderRadius: CardRadius,
    marginTop: Spacing.two,
  },
  clockText: { fontSize: 72, lineHeight: 80, fontWeight: 800, fontVariant: ['tabular-nums'] },
});
