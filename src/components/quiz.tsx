import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Choice, Heading, ProgressBar, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { GOALS } from '@/data/goals';
import type { Answers } from '@/data/types';
import { bulkAllowed, draftFrom, finalizeAnswers, togglePick, type AnswerDraft } from '@/lib/answers';

type Value = string | number | boolean;

type Step = {
  key: keyof AnswerDraft;
  title: string;
  subtitle: string;
  /** Several answers can be picked. */
  multi?: boolean;
  /** Shows a "Pick all" button (multi steps only). */
  pickAll?: boolean;
  options: { value: Value; label: string; detail?: string }[];
  /** Only ask this step when it returns true. */
  when?: (d: AnswerDraft) => boolean;
};

const STEPS: Step[] = [
  {
    key: 'goals',
    multi: true,
    title: 'What do you want to change?',
    subtitle: 'Pick all that apply. Your first pick is your main goal.',
    options: GOALS.map((g) => ({ value: g.id, label: `${g.emoji}  ${g.title}`, detail: g.blurb })),
  },
  {
    key: 'bulk',
    title: 'Do you want to gain weight?',
    subtitle: 'Bulk mode sets a daily calorie and protein target and a weekly weigh-in.',
    when: (d) => bulkAllowed(d.goals),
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
      { value: 'falling-off', label: 'Active, but falling off', detail: 'I’ve been training and want to get back on track' },
      { value: 'active', label: 'Very active', detail: 'I train most weeks and want to push further' },
    ],
  },
  {
    key: 'equipmentAll',
    multi: true,
    pickAll: true,
    title: 'What do you have?',
    subtitle: 'Pick everything you have. We’ll only show workouts you can actually do.',
    options: [
      { value: 'none', label: 'Nothing — just me', detail: 'Bodyweight at home' },
      { value: 'dumbbells', label: 'Some dumbbells', detail: 'At home' },
      { value: 'gym', label: 'A gym membership', detail: 'Machines and weights' },
    ],
  },
  {
    key: 'minutesAll',
    multi: true,
    title: 'How long per workout?',
    subtitle: 'Pick every length that fits your week. Short and consistent beats long and rare.',
    options: [
      { value: 10, label: '10 minutes' },
      { value: 20, label: '20 minutes' },
      { value: 30, label: '30 minutes' },
      { value: 60, label: '1 hour' },
      { value: 120, label: '2 hours' },
      { value: 180, label: '3 hours' },
    ],
  },
  {
    key: 'daysAll',
    multi: true,
    title: 'How many days a week?',
    subtitle: 'Pick all that fit. Your weekly goal starts at the fewest, and you can change it later.',
    options: [
      { value: 2, label: '2 days', detail: 'A gentle start' },
      { value: 3, label: '3 days', detail: 'Most popular' },
      { value: 4, label: '4 days', detail: 'Ready to commit' },
      { value: 5, label: '5 days', detail: 'Training most days' },
      { value: 6, label: '6 days', detail: 'Almost every day' },
      { value: 7, label: '7 days', detail: 'Every day' },
    ],
  },
];

export function Quiz({ initial, onDone }: { initial?: Answers | null; onDone: (answers: Answers) => void }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<AnswerDraft>(() => draftFrom(initial));
  const steps = STEPS.filter((s) => !s.when || s.when(draft));
  const current = steps[Math.min(step, steps.length - 1)];
  const value = draft[current.key] as Value | Value[] | undefined;
  const picks = current.multi ? ((value as Value[] | undefined) ?? []) : [];
  const answered = current.multi ? picks.length > 0 : value !== undefined;
  const isLast = step >= steps.length - 1;

  const choose = (v: Value) =>
    setDraft((d) => ({
      ...d,
      [current.key]: current.multi ? togglePick((d[current.key] as Value[] | undefined) ?? [], v) : v,
    }));
  const pickAll = () => setDraft((d) => ({ ...d, [current.key]: current.options.map((o) => o.value) }));

  return (
    <Screen>
      <View style={styles.top}>
        <ProgressBar value={(step + 1) / steps.length} />
        <ThemedText type="small" themeColor="textSecondary">
          Step {step + 1} of {steps.length}
        </ThemedText>
      </View>

      <Heading title={current.title} subtitle={current.subtitle} />

      <View style={styles.options}>
        {current.options.map((o) => {
          const selected = current.multi ? picks.includes(o.value) : value === o.value;
          // On the goals step, the first pick of several is labeled as the main goal.
          const main = current.key === 'goals' && picks.length > 1 && picks[0] === o.value;
          return (
            <Choice
              key={String(o.value)}
              label={o.label}
              detail={main ? `Main goal · ${o.detail}` : o.detail}
              selected={selected}
              multi={current.multi}
              onPress={() => choose(o.value)}
            />
          );
        })}
      </View>

      {current.pickAll && picks.length < current.options.length && (
        <Button title="Pick all" variant="ghost" onPress={pickAll} />
      )}

      <Button
        title={isLast ? 'Build my plan' : 'Next'}
        disabled={!answered}
        onPress={() => (isLast ? onDone(finalizeAnswers(draft)) : setStep(step + 1))}
      />
      {step > 0 && <Button title="Back" variant="ghost" onPress={() => setStep(step - 1)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: Spacing.one, marginTop: Spacing.three },
  options: { gap: Spacing.two },
});
