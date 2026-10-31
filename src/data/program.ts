import type { GoalId } from './types';

/** One move in a block. `amount` is sets×reps, a time, or a distance, e.g. "4×8–10". */
export type ProgramMove = { name: string; amount: string };

/** A superset, circuit, warm-up, finisher or cardio piece. */
export type ProgramBlock = { label: string; moves: ProgramMove[]; note?: string };

export type DayName = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export type ProgramDay = {
  /** e.g. "split-w1-mon" — also stored in profile.completed when finished. */
  id: string;
  week: number;
  day: DayName;
  focus: string;
  title: string;
  emoji: string;
  goal: GoalId;
  note?: string;
  blocks: ProgramBlock[];
  rest?: boolean;
};

export const PROGRAM_WEEKS = [1, 2, 3, 4] as const;

export const PROGRAM_INTRO =
  'Six training days and one rest day a week. The program rotates through all 20 workouts over 4 weeks, then starts over at Week 1 a little heavier.';

export const PROGRAM_HOW_TO =
  'Each superset pairs two exercises done back to back. "4×12" means 4 sets of 12 reps. Unless a workout says otherwise, rest 1 minute between sets.';

export const PROGRAM_NOTES = [
  {
    title: 'Session length',
    text: 'Most workouts are about 40 working sets plus a finisher and up to 30 min of cardio. Resting 2–3 minutes between supersets keeps sessions near 75–90 minutes (5-minute rests push it close to 2 hours).',
  },
  {
    title: 'Arm recovery',
    text: 'Triceps work on Monday, biceps on Tuesday, and both again Friday. If your elbows ache, go lighter on Friday or swap it for a second HIIT day.',
  },
  { title: 'Progression', text: 'Once you hit the top of the rep range on all 4 sets, add weight next time.' },
  {
    title: 'Variety',
    text: 'The two "Running From Legs" workouts (Weeks 1 and 3) are nearly identical. Swapping one for a glute- or hamstring-focused day adds variety.',
  },
];

// Shorthand builders keep the program below easy to read and edit.
const m = (name: string, amount: string): ProgramMove => ({ name, amount });
const ss = (n: number, a: ProgramMove, b: ProgramMove): ProgramBlock => ({ label: `Superset ${n}`, moves: [a, b] });
const block = (label: string, moves: ProgramMove[], note?: string): ProgramBlock => ({ label, moves, note });
const cardio = (amount: string, name = 'Cardio, any') => block('Cardio', [m(name, amount)]);

// ---- Workouts that repeat in later weeks ----

const W1_MON: ProgramBlock[] = [
  ss(1, m('Barbell bench press', '4×8–10'), m('Incline dumbbell press', '4×10–12')),
  ss(2, m('Dumbbell flyes', '4×12'), m('Push-ups', '4×max')),
  ss(3, m('Chest press machine', '4×12'), m('Cable crossovers', '4×15')),
  ss(4, m('Decline bench press', '4×8–10'), m('Dips (assisted if needed)', '4×max')),
  block('Finisher', [m('Push-ups to failure', '3 sets')]),
  cardio('30 min'),
];

const W1_FRI: ProgramBlock[] = [
  ss(1, m('Barbell curls', '4×12'), m('Tricep dips', '4×12')),
  ss(2, m('Hammer curls', '4×15'), m('Tricep pushdowns', '4×12')),
  ss(3, m('Concentration curls', '4×12'), m('Skull crushers', '4×12')),
  ss(4, m('Preacher curls', '4×10'), m('Overhead tricep extension', '4×12')),
  ss(5, m('Incline dumbbell curls', '4×12'), m('Tricep kickbacks', '4×15')),
  block('Finisher', [m('Diamond push-ups', '3×max')]),
  cardio('30 min'),
];

const W1_SAT: ProgramBlock[] = [
  block('Warm-up', [m('Light jogging', '5 min')]),
  block(
    'HIIT — repeat 4 times',
    [m('Jump squats', '1 min'), m('High knees', '1 min'), m('Burpees', '1 min'), m('Mountain climbers', '1 min'), m('Walking rest', '1 min')]
  ),
  block('Bodyweight circuit — repeat 3 times', [
    m('Squat jumps', '15'),
    m('Bicycle crunches', '20'),
    m('Side plank', '30 s each side'),
  ]),
  block('Cool-down', [m('Stretching', '5 min')]),
];

const W2_SAT: ProgramBlock[] = [
  block('Warm-up', [m('Light jogging', '5 min')]),
  block('Circuit 1', [m('Squat jumps', '×15'), m('Push-ups', '×15'), m('Russian twists', '×20'), m('High knees', '30 s')]),
  block('Circuit 2', [
    m('Dumbbell lunges', '×12 (6 each side)'),
    m('Jumping jacks', '30 s'),
    m('Dumbbell shoulder press', '×12'),
    m('Plank', '1 min'),
  ]),
  block('Circuit 3', [
    m('Barbell deadlifts', '×12'),
    m('Mountain climbers', '30 s'),
    m('Tricep dips', '×15'),
    m('Bicycle crunches', '×20 (10 each side)'),
  ]),
  block('Circuit 4', [
    m('Burpees', '×20'),
    m('Jump rope', '1 min'),
    m('Dumbbell bicep curls', '×15'),
    m('Side plank', '30 s each side'),
  ]),
  block('Circuit 5', [
    m('Kettlebell swings', '×15'),
    m('Box jumps', '×15'),
    m('Leg raises', '×15'),
    m('Plank with shoulder taps', '30 s'),
  ]),
];

const REST: ProgramBlock[] = [];

type DayInput = Omit<ProgramDay, 'id' | 'week'>;

const WEEKS: Record<number, DayInput[]> = {
  1: [
    { day: 'Monday', focus: 'Chest (+ triceps)', title: 'Nothing But Chest (NBC)', emoji: '🏋️', goal: 'build-muscle', blocks: W1_MON },
    {
      day: 'Tuesday',
      focus: 'Back & biceps',
      title: "Back/Bi's",
      emoji: '💪',
      goal: 'build-muscle',
      blocks: [
        block('Warm-up', [m('Light cardio (jogging or rowing)', '5–10 min')]),
        ss(1, m('Deadlifts', '4×8'), m('Wide-grip pull-ups', '4×max')),
        ss(2, m('Bent-over barbell rows', '4×12'), m('Barbell curls', '4×12')),
        ss(3, m('T-bar rows', '4×10'), m('Hammer curls', '4×12')),
        ss(4, m('Dumbbell rows', '4×12 each arm'), m('Preacher curls', '4×12')),
        block('Finisher', [m('Plank with renegade rows', '3×10 each arm')]),
        cardio('30 min'),
      ],
    },
    {
      day: 'Wednesday',
      focus: 'Legs',
      title: "You're Not Running From Legs",
      emoji: '🦵',
      goal: 'get-active',
      blocks: [
        block('Warm-up', [m('Light cardio (jogging or cycling)', '5–10 min')]),
        ss(1, m('Squats', '4×10'), m('Romanian deadlifts', '4×12')),
        ss(2, m('Lunges', '4×12 each leg'), m('Leg press', '4×15')),
        ss(3, m('Leg extensions', '4×12'), m('Leg curls', '4×12')),
        ss(4, m('Calf raises', '4×15'), m('Seated calf raises', '4×15')),
        ss(5, m('Step-ups', '4×12 each leg'), m('Glute bridges', '4×15')),
        ss(6, m('Bulgarian split squats', '4×10 each leg'), m('Hip thrusts', '4×12')),
        block('Finisher', [m('Jump squats', '3×15')]),
      ],
    },
    {
      day: 'Thursday',
      focus: 'Shoulders',
      title: 'Shoulders!',
      emoji: '🔥',
      goal: 'more-energy',
      blocks: [
        block('Warm-up', [
          m('Arm circles', '1 min (30 s each way)'),
          m('Shoulder shrugs', '×15'),
          m('Shoulder circles', '30 s'),
        ]),
        ss(1, m('Overhead shoulder press', '4×12'), m('Lateral raises', '4×15')),
        ss(2, m('Front raises', '4×12'), m('Upright rows', '4×15')),
        ss(3, m('Arnold press', '4×12'), m('Rear delt flyes', '4×15')),
        ss(4, m('Shoulder shrugs', '4×15'), m('Plate front raises', '4×12')),
        block('Finisher', [m('Light shoulder press to failure', '3 sets')]),
        cardio('30 min'),
      ],
    },
    { day: 'Friday', focus: 'Arms', title: 'Arms on a Friday? Yes', emoji: '💪', goal: 'build-muscle', blocks: W1_FRI },
    { day: 'Saturday', focus: 'HIIT', title: 'HIIT Saturday', emoji: '⚡', goal: 'lose-weight', blocks: W1_SAT },
    { day: 'Sunday', focus: 'Rest', title: 'Rest day', emoji: '🙏', goal: 'get-active', blocks: REST, rest: true },
  ],
  2: [
    {
      day: 'Monday',
      focus: 'Chest',
      title: 'You Asked For This Buhd',
      emoji: '🏋️',
      goal: 'build-muscle',
      blocks: [
        ss(1, m('Barbell bench press', '4×12'), m('Dumbbell flyes', '4×12')),
        ss(2, m('Incline dumbbell press', '4×12'), m('Push-ups', '4×15')),
        ss(3, m('Cable chest press', '4×12'), m('Cable crossovers', '4×12')),
        ss(4, m('Dumbbell pullover', '4×12'), m('Decline push-ups', '4×15')),
        ss(5, m('Machine chest press', '4×12'), m('Incline dumbbell flyes', '4×12')),
        cardio('30 min', 'Incline treadmill (incline 12, speed 3)'),
      ],
    },
    {
      day: 'Tuesday',
      focus: 'Back & biceps',
      title: 'Back (And Biceps)',
      emoji: '💪',
      goal: 'build-muscle',
      blocks: [
        ss(1, m('Deadlifts', '4×8'), m('Barbell curls', '4×12')),
        ss(2, m('Bent-over rows', '4×10'), m('Hammer curls', '4×15')),
        ss(3, m('Pull-ups (assisted machine or bands if needed)', '4×max'), m('Preacher curls', '4×12')),
        ss(4, m('Seated cable rows', '4×12'), m('Concentration curls', '4×15')),
        ss(5, m('T-bar rows', '4×10'), m('Barbell curls', '4×12')),
        ss(6, m('Lat pulldowns', '4×12'), m('Hammer curls', '4×15')),
        block('Finisher', [m('21s with a barbell or dumbbells', '3 sets')]),
        cardio('30 min'),
      ],
    },
    {
      day: 'Wednesday',
      focus: 'Legs',
      title: 'Legs',
      emoji: '🦵',
      goal: 'get-active',
      blocks: [
        ss(1, m('Squats', '4×12'), m('Leg curls', '4×15')),
        ss(2, m('Lunges', '4×12 each leg'), m('Calf raises', '4×15')),
        ss(3, m('Romanian deadlifts', '4×12'), m('Leg press', '4×15')),
        ss(4, m('Step-ups', '4×12 each leg'), m('Glute bridges', '4×15')),
        cardio('10 min', 'Treadmill (incline 12, speed 3)'),
      ],
    },
    {
      day: 'Thursday',
      focus: 'Shoulders',
      title: 'Its Time To Get Right',
      emoji: '🔥',
      goal: 'more-energy',
      blocks: [
        block('Warm-up', [m('Light cardio (jogging or rowing)', '5–10 min')]),
        ss(1, m('Overhead press', '4×10'), m('Lateral raises', '4×12')),
        ss(2, m('Arnold press', '4×12'), m('Front raises', '4×15')),
        ss(3, m('Upright rows', '4×10'), m('Rear delt flyes', '4×12')),
        ss(4, m('Dumbbell shrugs', '4×15'), m('Face pulls', '4×15')),
        block('Finisher — shoulder burnout circuit', [
          m('Shoulder press', '3×15'),
          m('Lateral raises', '3×20'),
          m('Front raises', '3×20'),
        ]),
        cardio('30 min'),
      ],
    },
    {
      day: 'Friday',
      focus: 'Arms',
      title: 'Arms ASF',
      emoji: '💪',
      goal: 'build-muscle',
      blocks: [
        ss(1, m('Bicep curls', '4×15'), m('Tricep dips', '4×15')),
        ss(2, m('Hammer curls', '4×20'), m('Tricep kickbacks', '4×20')),
        ss(3, m('Concentration curls', '4×15'), m('Skull crushers', '4×15')),
        ss(4, m('Reverse curls', '4×20'), m('Overhead tricep extensions', '4×20')),
        ss(5, m('Cable bicep curls', '4×15'), m('Cable tricep pushdowns', '4×15')),
        cardio('30 min', 'Cardio, your choice'),
      ],
    },
    { day: 'Saturday', focus: 'HIIT', title: 'HIIT', emoji: '⚡', goal: 'lose-weight', blocks: W2_SAT },
    { day: 'Sunday', focus: 'Rest', title: 'Rest day', emoji: '🙏', goal: 'get-active', blocks: REST, rest: true },
  ],
  3: [
    {
      day: 'Monday',
      focus: 'Chest + triceps',
      title: "You're F***ed",
      emoji: '🏋️',
      goal: 'build-muscle',
      blocks: [
        ss(1, m('Bench press', '4×8'), m('Tricep pushdowns', '4×12')),
        ss(2, m('Dumbbell chest press', '4×10'), m('Skull crushers', '4×12')),
        ss(3, m('Incline dumbbell press', '4×10'), m('Close-grip bench press', '4×12')),
        ss(4, m('Chest dips', '4×12'), m('Overhead tricep extensions', '4×15')),
        ss(5, m('Cable flyes', '4×12'), m('Tricep kickbacks', '4×15')),
        cardio('10 min', 'Treadmill (incline 12, speed 3)'),
      ],
    },
    {
      day: 'Tuesday',
      focus: 'Back + core',
      title: 'Back LFG',
      emoji: '💪',
      goal: 'build-muscle',
      blocks: [
        ss(1, m('Pull-ups', '4×8'), m('Plank', '4×30 s')),
        ss(2, m('Barbell rows', '4×10'), m('Russian twists', '4×12 each side')),
        ss(3, m('Deadlifts', '4×6'), m('Bicycle crunches', '4×15 each side')),
        ss(4, m('Lat pulldowns', '4×12'), m('Superman', '4×10')),
        cardio('30 min', 'Incline walking (incline 12, speed 3)'),
      ],
    },
    {
      day: 'Wednesday',
      focus: 'Legs',
      title: "You Aren't Running From Legs",
      emoji: '🦵',
      goal: 'get-active',
      blocks: [
        block('Warm-up', [m('Light cardio (jogging or cycling)', '5–10 min')]),
        ss(1, m('Barbell squats', '4×10'), m('Romanian deadlifts', '4×12')),
        ss(2, m('Lunges', '4×12 each leg'), m('Leg press', '4×15')),
        ss(3, m('Leg extensions', '4×12'), m('Leg curls', '4×12')),
        ss(4, m('Calf raises', '4×15'), m('Glute bridges', '4×15')),
        block('Finisher', [m('Walking lunges with dumbbells', '3×20 steps (10 each leg)')]),
        cardio('30 min'),
      ],
    },
    {
      day: 'Thursday',
      focus: 'Shoulders + chest',
      title: 'Are You Ready?',
      emoji: '🔥',
      goal: 'more-energy',
      note: 'Rest 1 min 30 s between supersets.',
      blocks: [
        ss(1, m('Shoulder press (dumbbells or barbell)', '4×15'), m('Push-ups', '4×20')),
        ss(2, m('Lateral raises', '4×20'), m('Chest flyes', '4×15')),
        ss(3, m('Front raises', '4×20'), m('Tricep dips', '4×20')),
        ss(4, m('Arnold press', '4×15'), m('Incline bench press', '4×15')),
        ss(5, m('Upright rows', '4×20'), m('Tricep kickbacks', '4×20')),
        cardio('30 min', 'Incline treadmill (incline 12, speed 3)'),
      ],
    },
    {
      day: 'Friday',
      focus: 'Arms',
      title: 'S(ARMS) on a Friday',
      emoji: '💪',
      goal: 'build-muscle',
      blocks: [
        ss(1, m('Barbell curls', '4×12'), m('Tricep dips', '4×15')),
        ss(2, m('Hammer curls', '4×10'), m('Skull crushers', '4×12')),
        ss(3, m('Preacher curls', '4×10'), m('Overhead tricep extensions', '4×12')),
        ss(4, m('Concentration curls', '4×12'), m('Tricep kickbacks', '4×15')),
        ss(5, m('Cable curls', '4×12'), m('Tricep rope pushdowns', '4×15')),
        cardio('30 min', 'Incline treadmill walking'),
      ],
    },
    {
      day: 'Saturday',
      focus: 'HIIT',
      title: 'HIIT Saturday',
      emoji: '⚡',
      goal: 'lose-weight',
      note: 'Same as Week 1 Saturday.',
      blocks: W1_SAT,
    },
    { day: 'Sunday', focus: 'Rest', title: 'Rest day', emoji: '🙏', goal: 'get-active', blocks: REST, rest: true },
  ],
  4: [
    {
      day: 'Monday',
      focus: 'Chest (+ triceps)',
      title: 'Nothing But Chest (NBC)',
      emoji: '🏋️',
      goal: 'build-muscle',
      note: 'Same as Week 1 Monday. Try to beat your Week 1 weights or reps.',
      blocks: W1_MON,
    },
    {
      day: 'Tuesday',
      focus: 'Back & biceps',
      title: 'Back & Biceps (100-curl finisher)',
      emoji: '💪',
      goal: 'build-muscle',
      blocks: [
        ss(1, m('Preacher curls', '4×8'), m('Bent-over rows', '4×10')),
        ss(2, m('Lat pulldowns', '4×15'), m('Seated cable rows', '4×12')),
        ss(3, m('Hammer curls', '4×10'), m('Pull-ups', '4×to failure')),
        ss(4, m('Dumbbell pullovers', '4×15'), m('Back extensions', '4×15')),
        block(
          'Finisher',
          [m('Bicep curls, any weight', '100 each arm')],
          'As few breaks as possible.'
        ),
        cardio('30 min'),
      ],
    },
    {
      day: 'Wednesday',
      focus: 'Legs + shoulders',
      title: 'Legs and Shoulders',
      emoji: '🦵',
      goal: 'get-active',
      note: 'Rest 60–90 s between supersets.',
      blocks: [
        ss(1, m('Squats', '4×10'), m('Shoulder press', '4×12')),
        ss(2, m('Lunges', '4×12 each leg'), m('Lateral raises', '4×15')),
        ss(3, m('Leg press', '4×12'), m('Front raises', '4×15')),
        ss(4, m('Romanian deadlifts', '4×10'), m('Upright rows', '4×12')),
        ss(5, m('Calf raises', '4×15'), m('Arnold press', '4×12')),
        block('Finisher', [m('Jump squats', '3×20')]),
        cardio('30 min'),
      ],
    },
    {
      day: 'Thursday',
      focus: 'Back + core',
      title: 'Back Day w/ Core',
      emoji: '💪',
      goal: 'build-muscle',
      note: 'Shoulders were already trained Wednesday, so this week Thursday is back and core.',
      blocks: [
        ss(1, m('Seated cable rows', '4×10'), m('Plank', '4×30 s')),
        ss(2, m('Dumbbell pullovers', '4×12'), m('Russian twists', '4×12 each side')),
        ss(3, m('Bent-over dumbbell rows', '4×10'), m('Bicycle crunches', '4×15 each side')),
        ss(4, m('Reverse flyes', '4×12'), m('Superman', '4×10')),
        cardio('10 min', 'Stair stepper'),
      ],
    },
    {
      day: 'Friday',
      focus: 'Arms',
      title: 'Arms on a Friday? Yes',
      emoji: '💪',
      goal: 'build-muscle',
      note: 'Same as Week 1 Friday.',
      blocks: W1_FRI,
    },
    {
      day: 'Saturday',
      focus: 'HIIT',
      title: 'HIIT',
      emoji: '⚡',
      goal: 'lose-weight',
      note: 'Same as Week 2 Saturday.',
      blocks: W2_SAT,
    },
    { day: 'Sunday', focus: 'Rest', title: 'Rest day', emoji: '🙏', goal: 'get-active', blocks: REST, rest: true },
  ],
};

const SHORT: Record<DayName, string> = {
  Monday: 'mon',
  Tuesday: 'tue',
  Wednesday: 'wed',
  Thursday: 'thu',
  Friday: 'fri',
  Saturday: 'sat',
  Sunday: 'sun',
};

export const PROGRAM: ProgramDay[] = PROGRAM_WEEKS.flatMap((week) =>
  WEEKS[week].map((d) => ({ ...d, week, id: `split-w${week}-${SHORT[d.day]}` }))
);

export function programDayById(id: string) {
  return PROGRAM.find((d) => d.id === id);
}

export function programWeek(week: number) {
  return PROGRAM.filter((d) => d.week === week);
}

/** Week 1 is free to try; the rest of the program is part of Plus. */
export function programDayIsFree(day: ProgramDay) {
  return day.week === 1;
}

export function moveCount(day: ProgramDay) {
  return day.blocks.reduce((n, b) => n + b.moves.length, 0);
}

const DAY_NAMES: DayName[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Weekday name for a date (today by default), matching the program's days. */
export function todayName(date = new Date()): DayName {
  return DAY_NAMES[date.getDay()];
}

export function programDay(week: number, day: DayName) {
  return programWeek(week).find((d) => d.day === day) ?? programWeek(week)[0];
}
