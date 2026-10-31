import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Choice, Heading, ProgressBar, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { GOALS } from '@/data/goals';
import type { Answers } from '@/data/types';

type Step<K extends keyof Answers> = {
  key: K;
  title: string;
  subtitle: string;
  options: { value: Answers[K]; label: string; detail?: string }[];
  /** Only ask this step when it returns true. */
  when?: (a: Partial<Answers>) => boolean;
};

type AnyStep = { [K in keyof Answers]-?: Step<K> }[keyof Answers];

const STEPS: AnyStep[] = [
  {
    key: 'goal',
    title: 'What do you want to change?',
    subtitle: 'Pick the one that matters most right now.',
    options: GOALS.map((g) => ({ value: g.id, label: `${g.emoji}  ${g.title}`, detail: g.blurb })),
  },
  {
    key: 'bulk',
    title: 'Do you want to gain weight?',
    subtitle: 'Bulk mode sets a daily calorie and protein target and a weekly weigh-in.',
    when: (a) => a.goal === 'build-muscle',
    options: [
      { value: true, label: '🍚  Yes, bulk me up', detail: 'I want to add size and muscle' },
      { value: false, label: 'No, just get stronger', detail: 'Keep my weight about the same' },
    ],
  },
  {
    key: 'level',
    title: 'How active are you today?',
    subtitle: 'No judgement — everyone starts somewhere.',
    options: [
      { value: 'brand-new', label: 'Brand new', detail: 'I rarely exercise' },
      { value: 'some-experience', label: 'A little', detail: 'I’ve worked out before, on and off' },
    ],
  },
  {
    key: 'equipment',
    title: 'What do you have?',
    subtitle: 'We’ll only show workouts you can actually do.',
    options: [
      { value: 'none', label: 'Nothing — just me', detail: 'Bodyweight at home' },
      { value: 'dumbbells', label: 'Some dumbbells', detail: 'At home' },
      { value: 'gym', label: 'A gym membership', detail: 'Machines and weights' },
    ],
  },
  {
    key: 'minutes',
    title: 'How long per workout?',
    subtitle: 'Short and consistent beats long and rare.',
    options: [
      { value: 10, label: '10 minutes' },
      { value: 20, label: '20 minutes' },
      { value: 30, label: '30 minutes' },
    ],
  },
  {
    key: 'daysPerWeek',
    title: 'How many days a week?',
    subtitle: 'Start with what feels easy. You can change it later.',
    options: [
      { value: 2, label: '2 days', detail: 'A gentle start' },
      { value: 3, label: '3 days', detail: 'Most popular' },
      { value: 4, label: '4 days', detail: 'Ready to commit' },
    ],
  },
];

export function Quiz({ initial, onDone }: { initial?: Answers | null; onDone: (answers: Answers) => void }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>(initial ?? {});
  const steps = STEPS.filter((s) => !s.when || s.when(answers));
  const current = steps[step];
  const value = answers[current.key];
  const isLast = step === steps.length - 1;
  // Bulk mode only applies to the build-muscle goal, even if the goal changed after answering.
  const finish = () => onDone({ ...answers, bulk: answers.goal === 'build-muscle' && !!answers.bulk } as Answers);

  return (
    <Screen>
      <View style={styles.top}>
        <ProgressBar value={(step + 1) / steps.length} />
        <ThemedText type="small" themeColor="textSecondary">
          Step {step + 1} of {steps.length}
        </ThemedText>
      </View>

      <Heading title={current.title} subtitle={current.subtitle} />

      {current.options.map((o) => (
        <Choice
          key={String(o.value)}
          label={o.label}
          detail={o.detail}
          selected={value === o.value}
          onPress={() => setAnswers((a) => ({ ...a, [current.key]: o.value }))}
        />
      ))}

      <Button
        title={isLast ? 'Build my plan' : 'Next'}
        disabled={value === undefined}
        onPress={() => (isLast ? finish() : setStep(step + 1))}
      />
      {step > 0 && <Button title="Back" variant="ghost" onPress={() => setStep(step - 1)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: Spacing.one, marginTop: Spacing.three },
});
