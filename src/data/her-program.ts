import type { ProgramBlock, ProgramMove } from './program';
import type { DayName } from './program';

/**
 * Her Strength: an 8-week, 3-day full-body strength program for women, with dumbbells and a bench.
 *
 * Built on the ACSM position stand "Progression Models in Resistance Training for Healthy Adults"
 * (2009): beginners train each muscle 2–3 days a week with 8–12 reps, and add about 2–10% weight
 * once they can do 1–2 more reps than the target. The same advice applies to women and men; what
 * changes here is the focus (glutes, legs, back and posture) and a gentle start.
 *
 * The weeks build up: more sets first, then fewer reps with heavier weights. After Week 8 it starts
 * again at Week 1, a little heavier.
 */

export type HerDay = {
  /** e.g. "her-w3-wed". Also stored in profile.completed when finished. */
  id: string;
  week: number;
  day: DayName;
  title: string;
  emoji: string;
  focus: string;
  blocks: ProgramBlock[];
};

export const HER_WEEKS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const HER_DAYS: DayName[] = ['Monday', 'Wednesday', 'Friday'];

export const HER_INTRO =
  'Three full-body strength days a week (Monday, Wednesday and Friday) with dumbbells and a bench, at home or at the gym. Every week builds on the last, so you get stronger without guessing.';

export const HER_HOW_TO =
  'Each pair is two exercises done back to back, then rest 60–90 seconds. "3×12" means 3 sets of 12 reps. Pick a weight where the last 2 reps are hard but your form stays clean.';

/** What each stretch of weeks is for, shown on the program screen. */
export const HER_PHASES = [
  { weeks: '1–2', title: 'Learn the moves', text: '2 sets of 12. Light enough to nail your form.' },
  { weeks: '3–4', title: 'Build the base', text: '3 sets of 12. Same moves, one more set.' },
  { weeks: '5–6', title: 'Get stronger', text: '3 sets of 10 with heavier weights.' },
  { weeks: '7–8', title: 'Go heavier', text: '4 sets of 8. Your strongest weeks.' },
];

/** Sets × reps for the main lifts in each week. */
const MAIN: Record<number, string> = {
  1: '2×12',
  2: '2×12',
  3: '3×12',
  4: '3×12',
  5: '3×10',
  6: '3×10',
  7: '4×8',
  8: '4×8',
};
/** Smaller moves (arms, shoulders, glute work) stay in a higher rep range. */
const ACCESSORY: Record<number, string> = {
  1: '2×12',
  2: '2×12',
  3: '3×12',
  4: '3×12',
  5: '3×12',
  6: '3×12',
  7: '3×15',
  8: '3×15',
};
const CORE: Record<number, string> = {
  1: '2×30 sec',
  2: '2×30 sec',
  3: '3×30 sec',
  4: '3×30 sec',
  5: '3×40 sec',
  6: '3×40 sec',
  7: '3×45 sec',
  8: '3×45 sec',
};

const m = (name: string, amount: string): ProgramMove => ({ name, amount });
type Kind = 'main' | 'acc' | 'core' | 'fixed';
type Plan = { name: string; kind: Kind; fixed?: string };
const pair = (label: string, a: Plan, b: Plan) => ({ label, moves: [a, b] });

const TEMPLATES: Record<string, { title: string; emoji: string; focus: string; blocks: { label: string; moves: Plan[] }[] }> =
  {
    Monday: {
      title: 'Legs & Push',
      emoji: '🍑',
      focus: 'Squats, chest and shoulders',
      blocks: [
        {
          label: 'Warm-up',
          moves: [
            { name: 'Hip circles', kind: 'fixed', fixed: '30 sec' },
            { name: 'Bodyweight squats', kind: 'fixed', fixed: '10' },
            { name: 'Arm circles', kind: 'fixed', fixed: '30 sec' },
          ],
        },
        pair('Pair 1', { name: 'Goblet squat', kind: 'main' }, { name: 'Dumbbell chest press', kind: 'main' }),
        pair('Pair 2', { name: 'Romanian deadlift', kind: 'main' }, { name: 'Dumbbell rows', kind: 'main' }),
        pair('Pair 3', { name: 'Reverse lunges', kind: 'acc' }, { name: 'Lateral raises', kind: 'acc' }),
        pair('Core', { name: 'Dead bug', kind: 'core' }, { name: 'Side plank', kind: 'core' }),
      ],
    },
    Wednesday: {
      title: 'Glutes & Pull',
      emoji: '💪',
      focus: 'Glutes, back and arms',
      blocks: [
        {
          label: 'Warm-up',
          moves: [
            { name: 'Glute bridges', kind: 'fixed', fixed: '12' },
            { name: 'Bird dog', kind: 'fixed', fixed: '8 each side' },
            { name: 'Arm circles', kind: 'fixed', fixed: '30 sec' },
          ],
        },
        pair('Pair 1', { name: 'Hip thrusts', kind: 'main' }, { name: 'Dumbbell shoulder press', kind: 'main' }),
        pair('Pair 2', { name: 'Bulgarian split squats', kind: 'main' }, { name: 'Chest supported row', kind: 'main' }),
        pair('Pair 3', { name: 'Step-ups', kind: 'acc' }, { name: 'Hammer curl', kind: 'acc' }),
        pair('Core', { name: 'Plank', kind: 'core' }, { name: 'Donkey kicks', kind: 'acc' }),
      ],
    },
    Friday: {
      title: 'Full Body Strong',
      emoji: '🔥',
      focus: 'Whole body, a bit of everything',
      blocks: [
        {
          label: 'Warm-up',
          moves: [
            { name: 'Hip circles', kind: 'fixed', fixed: '30 sec' },
            { name: 'Banded lateral walk', kind: 'fixed', fixed: '10 steps each way' },
            { name: 'Arm circles', kind: 'fixed', fixed: '30 sec' },
          ],
        },
        pair('Pair 1', { name: 'Sumo squat', kind: 'main' }, { name: 'Incline dumbbell press', kind: 'main' }),
        pair('Pair 2', { name: 'Sumo deadlift', kind: 'main' }, { name: 'Reverse flyes', kind: 'acc' }),
        pair('Pair 3', { name: 'Walking lunges', kind: 'acc' }, { name: 'Tricep kickbacks', kind: 'acc' }),
        {
          label: 'Finisher',
          moves: [{ name: 'Farmers carry', kind: 'fixed', fixed: '3×40 steps' }],
        },
      ],
    },
  };

const SHORT: Partial<Record<DayName, string>> = { Monday: 'mon', Wednesday: 'wed', Friday: 'fri' };

function amountFor(p: Plan, week: number) {
  if (p.kind === 'fixed') return p.fixed ?? '';
  if (p.kind === 'core') return CORE[week];
  if (p.kind === 'acc') return ACCESSORY[week];
  return MAIN[week];
}

export const HER_PROGRAM: HerDay[] = HER_WEEKS.flatMap((week) =>
  HER_DAYS.map((day) => {
    const t = TEMPLATES[day];
    return {
      id: `her-w${week}-${SHORT[day]}`,
      week,
      day,
      title: t.title,
      emoji: t.emoji,
      focus: t.focus,
      blocks: t.blocks.map((b) => ({ label: b.label, moves: b.moves.map((p) => m(p.name, amountFor(p, week))) })),
    };
  })
);

/** Moves that get a weight log and a "try this weight next" hint. */
export const HER_WEIGHTED = new Set(
  Object.values(TEMPLATES).flatMap((t) =>
    t.blocks.flatMap((b) => b.moves.filter((p) => p.kind === 'main' || (p.kind === 'acc' && !/donkey|lunges$/i.test(p.name))).map((p) => p.name))
  )
);

export function herDayById(id: string) {
  return HER_PROGRAM.find((d) => d.id === id);
}

export function herWeek(week: number) {
  return HER_PROGRAM.filter((d) => d.week === week);
}

/** Week 1 is free to try; the rest is part of Plus. */
export function herDayIsFree(day: HerDay) {
  return day.week === 1;
}

/** The workout for that weekday, or undefined on a rest day. */
export function herDay(week: number, day: DayName) {
  return herWeek(week).find((d) => d.day === day);
}
