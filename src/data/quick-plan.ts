import type { Equipment, GoalId, Level } from './types';

/**
 * The 4-Week Plan: the quick-workout track as a program that changes every week.
 *
 * Every week has up to four workouts (slots A–D). Members get as many as their
 * "days a week" answer says (2 → A, B · 3 → A, B, C · 4 → all four). Each workout
 * is written once for no equipment; the dumbbell and gym versions swap moves in
 * from SWAPS below. Every move name here has an animated demo in exercise-demos.ts.
 */

export const QUICK_PLAN_WEEKS = [1, 2, 3, 4] as const;
export type QuickWeek = (typeof QUICK_PLAN_WEEKS)[number];

export const QUICK_PLAN_SLOTS = ['a', 'b', 'c', 'd'] as const;
export type QuickSlot = (typeof QUICK_PLAN_SLOTS)[number];

/** `easy` is what brand-new members do instead. */
export type QuickMove = { name: string; amount: string; easy?: { name: string; amount: string } };

export type QuickPlanDay = {
  /** e.g. "qp-none-w2-b" — also stored in profile.completed when finished. */
  id: string;
  week: QuickWeek;
  slot: QuickSlot;
  equipment: Equipment;
  title: string;
  focus: string;
  emoji: string;
  goal: GoalId;
  /** The Week 4 check-in is always one round. */
  oneRound?: boolean;
  note?: string;
  moves: QuickMove[];
};

export const QUICK_PLAN_THEMES: Record<QuickWeek, { name: string; text: string }> = {
  1: { name: 'Foundation', text: 'Learn the moves. Go slow and keep good form.' },
  2: { name: 'Build', text: 'A few more reps and one new move in each workout.' },
  3: { name: 'Challenge', text: 'Harder versions and shorter rest. You’re ready.' },
  4: { name: 'Recover', text: 'A lighter week and a quick check-in to see how far you’ve come.' },
};

export const QUICK_PLAN_INTRO =
  'A new set of workouts every week for 4 weeks, sized to your days and minutes. After Week 4 it starts again with one extra round.';

const SLOT_INFO: Record<QuickSlot, { focus: string; emoji: string; goal: GoalId }> = {
  a: { focus: 'Lower body', emoji: '🦵', goal: 'build-muscle' },
  b: { focus: 'Upper body & core', emoji: '💪', goal: 'build-muscle' },
  c: { focus: 'Cardio', emoji: '⚡', goal: 'lose-weight' },
  d: { focus: 'Core & stretch', emoji: '🙏', goal: 'more-energy' },
};

// Shorthand keeps the plan below easy to read and edit.
const m = (name: string, amount: string, easy?: [string, string]): QuickMove => ({
  name,
  amount,
  easy: easy && { name: easy[0], amount: easy[1] },
});

type Base = { title: string; moves: QuickMove[]; oneRound?: boolean; note?: string };

const BASE: Record<QuickWeek, Record<QuickSlot, Base>> = {
  1: {
    a: {
      title: 'Lower Body Foundation',
      moves: [
        m('Bodyweight squats', '12 reps'),
        m('Reverse lunges', '8 each leg'),
        m('Glute bridges', '15 reps'),
        m('Calf raises', '15 reps'),
        m('Plank', '20 sec'),
      ],
    },
    b: {
      title: 'Upper Body Foundation',
      moves: [
        m('Incline push-ups', '10 reps', ['Wall push-ups', '10 reps']),
        m('Superman', '10 reps'),
        m('Arm circles', '30 sec'),
        m('Dead bug', '8 each side'),
        m('Side plank', '15 sec each side'),
      ],
    },
    c: {
      title: 'Cardio Foundation',
      moves: [
        m('March in place', '45 sec'),
        m('Jumping jacks', '30 sec'),
        m('Bodyweight squats', '10 reps'),
        m('High knees', '30 sec'),
        m('Mountain climbers', '20 sec'),
      ],
    },
    d: {
      title: 'Core & Stretch',
      moves: [
        m('Cat-cow stretch', '60 sec'),
        m('Hip flexor stretch', '30 sec each side'),
        m('Hamstring stretch', '30 sec each side'),
        m('Dead bug', '8 each side'),
        m('Chest opener', '30 sec'),
        m('Standing side reach', '30 sec each side'),
      ],
    },
  },
  2: {
    a: {
      title: 'Lower Body Build',
      moves: [
        m('Bodyweight squats', '15 reps'),
        m('Split squat', '8 each leg'),
        m('Glute bridges', '20 reps (hold 2 sec at the top)'),
        m('Step-ups', '10 each leg'),
        m('Calf raises', '20 reps'),
      ],
    },
    b: {
      title: 'Upper Body Build',
      moves: [
        m('Incline push-ups', '10 reps'),
        m('Superman', '12 reps'),
        m('Tricep dips', '8 reps'),
        m('Plank with shoulder taps', '16 taps'),
        m('Bicycle crunches', '20 reps'),
      ],
    },
    c: {
      title: 'Cardio Build',
      moves: [
        m('Jumping jacks', '45 sec'),
        m('Reverse lunges', '10 each leg'),
        m('High knees', '40 sec'),
        m('Mountain climbers', '30 sec'),
        m('Plank', '30 sec'),
      ],
    },
    d: {
      title: 'Core Build & Stretch',
      moves: [
        m('Cat-cow stretch', '60 sec'),
        m('Leg raises', '10 reps'),
        m('Side plank', '20 sec each side'),
        m('Hip flexor stretch', '45 sec each side'),
        m('Hamstring stretch', '45 sec each side'),
      ],
    },
  },
  3: {
    a: {
      title: 'Lower Body Challenge',
      moves: [
        m('Jump squats', '10 reps', ['Bodyweight squats', '20 reps']),
        m('Reverse lunges', '12 each leg'),
        m('Split squat', '10 each leg'),
        m('Glute bridges', '25 reps'),
        m('Calf raises', '25 reps'),
      ],
    },
    b: {
      title: 'Upper Body Challenge',
      moves: [
        m('Push-ups', '8 reps (knees down is fine)', ['Incline push-ups', '12 reps']),
        m('Diamond push-ups', '6 reps', ['Incline push-ups', '8 reps']),
        m('Tricep dips', '12 reps'),
        m('Superman', '15 reps'),
        m('Plank', '40 sec'),
        m('Russian twists', '20 reps'),
      ],
    },
    c: {
      title: 'Cardio Challenge',
      moves: [
        m('Burpees', '8 reps', ['Reverse lunges', '10 each leg']),
        m('Jumping jacks', '60 sec'),
        m('Mountain climbers', '40 sec'),
        m('Jump squats', '10 reps', ['Bodyweight squats', '15 reps']),
        m('High knees', '45 sec'),
      ],
    },
    d: {
      title: 'Core Challenge & Stretch',
      moves: [
        m('Dead bug', '12 each side'),
        m('Leg raises', '12 reps'),
        m('Bicycle crunches', '24 reps'),
        m('Side plank', '30 sec each side'),
        m('Cat-cow stretch', '60 sec'),
        m('Hip flexor stretch', '45 sec each side'),
      ],
    },
  },
  4: {
    a: {
      title: 'Easy Lower Body',
      moves: [
        m('Bodyweight squats', '12 reps'),
        m('Glute bridges', '15 reps'),
        m('Reverse lunges', '8 each leg'),
        m('Hamstring stretch', '45 sec each side'),
      ],
    },
    b: {
      title: 'Check-In',
      oneRound: true,
      note: 'One round. Write down your numbers and try to beat them next time you reach Week 4.',
      moves: [
        m('Push-ups', 'As many as you can in 60 sec (any version)'),
        m('Bodyweight squats', 'As many as you can in 60 sec'),
        m('Plank', 'Hold as long as you can'),
      ],
    },
    c: {
      title: 'Easy Cardio',
      moves: [m('Brisk walk', '10 min'), m('Arm circles', '30 sec'), m('Standing side reach', '30 sec each side')],
    },
    d: {
      title: 'Full Stretch',
      moves: [
        m('Cat-cow stretch', '60 sec'),
        m('Hip flexor stretch', '45 sec each side'),
        m('Hamstring stretch', '45 sec each side'),
        m('Chest opener', '45 sec'),
        m('Standing side reach', '30 sec each side'),
      ],
    },
  },
};

/** No-equipment move → its dumbbell or gym version. `amount` replaces the original when given. */
type Swap = { name: string; amount?: string };

const SWAPS: Record<Exclude<Equipment, 'none'>, Record<string, Swap>> = {
  dumbbells: {
    'Bodyweight squats': { name: 'Goblet squat' },
    'Reverse lunges': { name: 'Dumbbell lunges' },
    'Glute bridges': { name: 'Romanian deadlift', amount: '12 reps' },
    Superman: { name: 'Single-arm row', amount: '10 each arm' },
    'Incline push-ups': { name: 'Floor press' },
    'Wall push-ups': { name: 'Floor press' },
    'Push-ups': { name: 'Dumbbell chest press', amount: '10 reps' },
    'Arm circles': { name: 'Dumbbell shoulder press', amount: '10 reps' },
    'Tricep dips': { name: 'Overhead tricep extension' },
    'March in place': { name: 'Brisk walk' },
  },
  gym: {
    'Bodyweight squats': { name: 'Leg press' },
    'Reverse lunges': { name: 'Dumbbell lunges' },
    'Glute bridges': { name: 'Romanian deadlift', amount: '12 reps' },
    Superman: { name: 'Seated cable row', amount: '12 reps' },
    'Incline push-ups': { name: 'Chest press machine' },
    'Wall push-ups': { name: 'Chest press machine' },
    'Push-ups': { name: 'Bench press', amount: '10 reps' },
    'Arm circles': { name: 'Shoulder press', amount: '10 reps' },
    'Tricep dips': { name: 'Tricep pushdowns' },
    'March in place': { name: 'Incline treadmill walking' },
    'Brisk walk': { name: 'Incline treadmill walking' },
    'Step-ups': { name: 'Leg curls', amount: '12 reps' },
  },
};

/** One extra move in the Week 2 and 3 upper-body workouts when there's equipment. */
const EXTRA: Record<Exclude<Equipment, 'none'>, QuickMove> = {
  dumbbells: m('Hammer curls', '12 reps'),
  gym: m('Lat pulldown', '12 reps'),
};

/** Equipment moves that get a weight log in the workout player. */
export const WEIGHTED_MOVES = new Set(
  [...Object.values(SWAPS.dumbbells), ...Object.values(SWAPS.gym), ...Object.values(EXTRA)]
    .map((s) => s.name)
    .filter((name) => !/walk/i.test(name))
);

/** The check-in stays bodyweight for everyone, so the numbers compare across rounds. */
function swapMove(move: QuickMove, equipment: Equipment, checkIn: boolean): QuickMove {
  if (equipment === 'none' || checkIn) return move;
  const swap = SWAPS[equipment][move.name];
  if (!swap) return move;
  // A swapped move has no easier version: brand-new members just go lighter.
  return { name: swap.name, amount: swap.amount ?? move.amount };
}

function buildDay(week: QuickWeek, slot: QuickSlot, equipment: Equipment): QuickPlanDay {
  const base = BASE[week][slot];
  const checkIn = !!base.oneRound;
  const moves = base.moves.map((mv) => swapMove(mv, equipment, checkIn));
  if (equipment !== 'none' && slot === 'b' && (week === 2 || week === 3)) moves.push(EXTRA[equipment]);
  return {
    id: `qp-${equipment}-w${week}-${slot}`,
    week,
    slot,
    equipment,
    title: base.title,
    ...SLOT_INFO[slot],
    oneRound: base.oneRound,
    note: base.note,
    moves,
  };
}

const EQUIPMENTS: Equipment[] = ['none', 'dumbbells', 'gym'];

export const QUICK_PLAN: QuickPlanDay[] = EQUIPMENTS.flatMap((e) =>
  QUICK_PLAN_WEEKS.flatMap((w) => QUICK_PLAN_SLOTS.map((s) => buildDay(w, s, e)))
);

export function quickPlanDayById(id: string) {
  return QUICK_PLAN.find((d) => d.id === id);
}

export function quickPlanDay(equipment: Equipment, week: number, slot: QuickSlot) {
  return quickPlanDayById(`qp-${equipment}-w${week}-${slot}`);
}

/** The slots a member trains, from their "days a week" answer. */
export function quickSlotsFor(daysPerWeek: number): QuickSlot[] {
  return QUICK_PLAN_SLOTS.slice(0, Math.min(4, Math.max(1, daysPerWeek)));
}

/** Week 1 is free each time round; Plus unlocks Weeks 2–4 (same as the Gym Split). */
export function quickPlanDayIsFree(day: Pick<QuickPlanDay, 'week'>) {
  return day.week === 1;
}

/** Rounds from the minutes answer, one more each time round (up to 5), one fewer in Week 4. */
export function quickPlanRounds(day: Pick<QuickPlanDay, 'week' | 'oneRound'>, minutes: number, cycle = 1) {
  if (day.oneRound) return 1;
  const base = minutes <= 10 ? 2 : minutes <= 20 ? 3 : minutes <= 30 ? 4 : 5;
  const rounds = Math.min(5, base + Math.max(0, cycle - 1));
  return day.week === 4 ? Math.max(1, rounds - 1) : rounds;
}

/** The moves as this member does them: brand-new members get the easier versions. */
export function quickPlanMoves(day: QuickPlanDay, level: Level) {
  return day.moves.map((mv) => (level === 'brand-new' && mv.easy ? mv.easy : { name: mv.name, amount: mv.amount }));
}

/** Short how-to for each move, shown under it in the workout player. */
export const MOVE_TIPS: Record<string, string> = {
  'Bodyweight squats': 'Feet shoulder-width, sit back like there’s a chair, chest up.',
  'Reverse lunges': 'Step back and lower until both knees bend to about 90°.',
  'Glute bridges': 'Lie on your back, push through your heels and squeeze at the top.',
  'Calf raises': 'Rise onto your toes slowly, then lower all the way down.',
  Plank: 'Elbows under shoulders, body in a straight line. Breathe.',
  'Incline push-ups': 'Hands on a counter or sturdy chair. Lower your chest, then push away.',
  'Wall push-ups': 'Hands on a wall at shoulder height. Keep your body straight.',
  Superman: 'Lie face down and lift your arms and legs a few inches. Hold for a breath.',
  'Arm circles': 'Arms straight out to the sides. Small circles, then switch direction.',
  'Dead bug': 'On your back, lower the opposite arm and leg while your low back stays down.',
  'Side plank': 'Elbow under shoulder, hips lifted. Drop to your knees if you need to.',
  'March in place': 'Swing your arms and lift your knees to a comfy height.',
  'Jumping jacks': 'Land softly. Step side to side instead if you need low impact.',
  'High knees': 'Drive your knees up and pump your arms. March it if you need to.',
  'Mountain climbers': 'From a high plank, bring one knee in at a time. Keep your hips low.',
  'Cat-cow stretch': 'On hands and knees, round your back, then let it sag. Move with your breath.',
  'Hip flexor stretch': 'Half-kneel, tuck your hips and lean forward gently.',
  'Hamstring stretch': 'Straight leg out front, hinge at the hips until you feel a gentle pull.',
  'Chest opener': 'Hands clasped behind you, lift your chest and squeeze your shoulder blades.',
  'Standing side reach': 'Reach one arm overhead and lean gently. Switch sides.',
  'Split squat': 'One foot forward, one back. Lower straight down, then stand.',
  'Step-ups': 'Use a sturdy step or bench. Drive through the front heel.',
  'Tricep dips': 'Hands on the edge of a sturdy chair, bend your elbows straight back.',
  'Plank with shoulder taps': 'From a high plank, tap the opposite shoulder without rocking your hips.',
  'Bicycle crunches': 'Bring elbow toward the opposite knee. Slow beats fast.',
  'Leg raises': 'On your back, lift straight legs up, then lower slowly. Keep your low back down.',
  'Jump squats': 'Squat, then jump. Land softly back into the squat.',
  'Push-ups': 'Hands under shoulders, body straight. Knees down is fine.',
  'Diamond push-ups': 'Hands close together under your chest. Elbows stay near your sides.',
  'Russian twists': 'Lean back a little and turn side to side. Feet can stay down.',
  Burpees: 'Squat, step or jump back to a plank, come back up and stand tall.',
  'Brisk walk': 'Walk like you’re running late. You should be able to talk, not sing.',
  'Goblet squat': 'Hold one dumbbell at your chest and sit back between your heels.',
  'Dumbbell lunges': 'A dumbbell in each hand. Step back and lower with control.',
  'Romanian deadlift': 'Soft knees, push your hips back and keep the weights close to your legs.',
  'Single-arm row': 'One hand on a bench, pull the dumbbell to your hip.',
  'Floor press': 'Lie on the floor and press the dumbbells up over your chest.',
  'Dumbbell chest press': 'On a bench or floor, press the dumbbells up and lower slowly.',
  'Dumbbell shoulder press': 'Press the dumbbells overhead without arching your back.',
  'Overhead tricep extension': 'Hold one dumbbell overhead and lower it behind your head.',
  'Hammer curls': 'Palms facing each other, curl up without swinging.',
  'Leg press': 'Feet shoulder-width. Lower until your knees are at about 90°.',
  'Seated cable row': 'Sit tall and pull the handle to your belly button.',
  'Chest press machine': 'Set the seat so the handles line up with your chest.',
  'Bench press': 'Feet flat, lower the bar to mid-chest. Use a spotter for heavy sets.',
  'Shoulder press': 'Press up without arching your back. Start light.',
  'Tricep pushdowns': 'Elbows pinned to your sides. Push down and squeeze.',
  'Incline treadmill walking': 'Pick an incline you can keep up without holding the rails.',
  'Leg curls': 'Curl your heels toward you slowly, then lower with control.',
  'Lat pulldown': 'Pull the bar to your upper chest. Don’t lean back too far.',
};
