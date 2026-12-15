import { HER_HOW_TO, HER_WEIGHTED, herDay, herDayById, herDayIsFree, type HerDay } from '@/data/her-program';
import { programDay, programDayById, programDayIsFree, todayName, type ProgramDay } from '@/data/program';
import {
  MOVE_TIPS,
  QUICK_PLAN_THEMES,
  WEIGHTED_MOVES,
  quickPlanDay,
  quickPlanDayById,
  quickPlanDayIsFree,
  quickPlanMoves,
  quickPlanRounds,
  quickSlotsFor,
  type QuickPlanDay,
  type QuickSlot,
} from '@/data/quick-plan';
import type { GoalId, Profile, Track } from '@/data/types';
import { workoutById, type Workout } from '@/data/workouts';
import { isExperienced, planDays } from '@/lib/answers';
import { addDays, dayKey, mondayOf } from '@/lib/dates';
import { canUse } from '@/lib/progress';

/** One move as the workout player shows it. `trackWeight` adds a weight log. */
export type SessionMove = { name: string; amount: string; tip?: string; video?: string; trackWeight?: boolean };
export type SessionBlock = { label: string; moves: SessionMove[]; note?: string };

/** A quick workout or a Gym Split day, in one shape for the workout player. */
export type Session = {
  id: string;
  kind: Track;
  title: string;
  emoji: string;
  goal: GoalId;
  eyebrow: string;
  meta: string;
  intro: string;
  note?: string;
  free: boolean;
  rest?: boolean;
  warmUp?: boolean;
  blocks: SessionBlock[];
};

const EQUIPMENT_LABEL = { none: 'No equipment', dumbbells: 'Dumbbells', gym: 'Gym' } as const;

// Moves where a weight log makes no sense, even inside a superset.
const BODYWEIGHT = /push-up|pull-up|dip|plank|jump|burpee|crunch|twist|superman|bridge|high knees|mountain|leg raises|walking rest/i;

function fromWorkout(w: Workout): Session {
  const rounds = `${w.rounds} ${w.rounds === 1 ? 'round' : 'rounds'}`;
  return {
    id: w.id,
    kind: 'quick',
    title: w.title,
    emoji: w.emoji,
    goal: w.goals[0],
    eyebrow: `${w.minutes} min · ${rounds}`,
    meta: w.summary,
    intro: `Do every move in order, then repeat for ${rounds}. Rest 30–60 sec between moves.`,
    free: w.free,
    warmUp: true,
    blocks: [{ label: `The moves · ${rounds}`, moves: w.exercises }],
  };
}

function fromProgramDay(d: ProgramDay): Session {
  const moves = d.blocks.reduce((n, b) => n + b.moves.length, 0);
  return {
    id: d.id,
    kind: 'split',
    title: d.title,
    emoji: d.emoji,
    goal: d.goal,
    eyebrow: `Week ${d.week} · ${d.day} · ${d.focus}`,
    meta: d.rest ? 'Recover, refuel and rest in Him.' : `${d.blocks.length} blocks · ${moves} moves`,
    intro:
      'Each superset pairs two exercises done back to back. "4×12" means 4 sets of 12 reps. Unless it says otherwise, rest 1 minute between sets.',
    note: d.note,
    free: programDayIsFree(d),
    rest: d.rest,
    blocks: d.blocks.map((b) => ({
      ...b,
      moves: b.moves.map((m) => ({
        ...m,
        trackWeight: /^(Superset|Finisher)/.test(b.label) && !BODYWEIGHT.test(m.name),
      })),
    })),
  };
}

function fromHerDay(d: HerDay): Session {
  const moves = d.blocks.reduce((n, b) => n + b.moves.length, 0);
  return {
    id: d.id,
    kind: 'her',
    title: d.title,
    emoji: d.emoji,
    goal: 'build-muscle',
    eyebrow: `Her Strength · Week ${d.week} · ${d.day}`,
    meta: `${d.focus} · ${moves} moves`,
    intro: HER_HOW_TO,
    free: herDayIsFree(d),
    blocks: d.blocks.map((b) => ({
      ...b,
      moves: b.moves.map((m) => ({ ...m, trackWeight: HER_WEIGHTED.has(m.name) })),
    })),
  };
}

/** Her Strength trains Monday, Wednesday and Friday; the other days show this. */
const HER_REST: Session = {
  id: 'her-rest',
  kind: 'her',
  title: 'Rest day',
  emoji: '🙏',
  goal: 'get-active',
  eyebrow: 'Her Strength',
  meta: 'Muscles grow on rest days. A walk is a great extra. Recover, refuel and rest in Him.',
  intro: '',
  free: true,
  rest: true,
  blocks: [],
};

function fromQuickPlanDay(d: QuickPlanDay, profile?: Profile, cycle = 1): Session {
  const a = profile?.answers;
  const rounds = quickPlanRounds(d, a?.minutes ?? 20, cycle);
  const roundsText = `${rounds} ${rounds === 1 ? 'round' : 'rounds'}`;
  const theme = QUICK_PLAN_THEMES[d.week];
  const moves = quickPlanMoves(d, a?.level ?? 'brand-new').map((mv) => ({
    ...mv,
    tip: MOVE_TIPS[mv.name],
    trackWeight: WEIGHTED_MOVES.has(mv.name),
  }));
  return {
    id: d.id,
    kind: 'quick',
    title: d.title,
    emoji: d.emoji,
    goal: d.goal,
    eyebrow: `Week ${d.week} · ${theme.name} · ${roundsText}`,
    meta: `${d.focus} · ${moves.length} moves`,
    intro: d.oneRound
      ? 'Do each move once and note your numbers.'
      : `Do every move in order, then repeat for ${roundsText}. Rest ${d.week === 3 ? '30 sec' : '30–60 sec'} between moves.`,
    note: d.note,
    free: quickPlanDayIsFree(d),
    warmUp: true,
    blocks: [{ label: `The moves · ${roundsText}`, moves }],
  };
}

/** Shown on Today once this week's plan workouts are all done. */
const QUICK_REST: Session = {
  id: 'qp-rest',
  kind: 'quick',
  title: 'Rest day',
  emoji: '🙏',
  goal: 'get-active',
  eyebrow: '4-Week Plan',
  meta: 'You finished this week’s workouts. Recover, refuel and rest in Him.',
  intro: '',
  free: true,
  rest: true,
  blocks: [],
};

/** `profile` sizes 4-Week Plan workouts to the member's minutes, level and round. */
export function sessionById(id: string, profile?: Profile): Session | undefined {
  const w = workoutById(id);
  if (w) return fromWorkout(w);
  const d = programDayById(id);
  if (d) return fromProgramDay(d);
  const h = herDayById(id);
  if (h) return fromHerDay(h);
  if (id === QUICK_REST.id) return QUICK_REST;
  if (id === HER_REST.id) return HER_REST;
  const q = quickPlanDayById(id);
  return q ? fromQuickPlanDay(q, profile, profile ? currentQuickWeek(profile).cycle : 1) : undefined;
}

export function quickMeta(w: Workout) {
  return `${w.minutes} min · ${EQUIPMENT_LABEL[w.equipment]} · ${w.exercises.length} moves`;
}

/** Experienced gym-goers start on the Gym Split; everyone else on quick workouts. */
export function userTrack(profile: Profile): Track {
  if (profile.track) return profile.track;
  const a = profile.answers;
  return a?.equipment === 'gym' && isExperienced(a.level) ? 'split' : 'quick';
}

/**
 * The Gym Split follows the calendar: Week 1 starts the week of the first split workout,
 * then it moves on every Monday and loops after Week 4. A missed day never leaves you stuck.
 */
export function currentProgramWeek(profile: Profile, date = new Date()) {
  const first = profile.completed.find((c) => c.workoutId.startsWith('split-'));
  if (!first) return 1;
  const weeks = Math.round((mondayOf(date).getTime() - mondayOf(first.date).getTime()) / (7 * 24 * 3600 * 1000));
  return (((weeks % 4) + 4) % 4) + 1;
}

/**
 * Her Strength follows the calendar too: Week 1 starts the week of the first Her Strength workout,
 * moves on every Monday and loops after Week 8. `cycle` counts the times round.
 */
export function currentHerWeek(profile: Profile, date = new Date()) {
  const first = profile.completed.find((c) => c.workoutId.startsWith('her-w'));
  if (!first) return { week: 1, cycle: 1 };
  const weeks = Math.round((mondayOf(date).getTime() - mondayOf(first.date).getTime()) / (7 * 24 * 3600 * 1000));
  return { week: (((weeks % 8) + 8) % 8) + 1, cycle: Math.floor(Math.max(0, weeks) / 8) + 1 };
}

/** Her Strength's session for a date: that weekday's workout, or a rest day. */
export function herSession(profile: Profile, date = new Date()) {
  const d = herDay(currentHerWeek(profile, date).week, todayName(date));
  return d ? fromHerDay(d) : HER_REST;
}

/**
 * The 4-Week Plan follows the calendar the same way: Week 1 starts the week of the first plan
 * workout, moves on every Monday and loops after Week 4. `cycle` counts the times round.
 */
export function currentQuickWeek(profile: Profile, date = new Date()) {
  const first = profile.completed.find((c) => c.workoutId.startsWith('qp-'));
  if (!first) return { week: 1, cycle: 1 };
  const weeks = Math.round((mondayOf(date).getTime() - mondayOf(first.date).getTime()) / (7 * 24 * 3600 * 1000));
  return { week: (((weeks % 4) + 4) % 4) + 1, cycle: Math.floor(Math.max(0, weeks) / 4) + 1 };
}

/** The slot of a plan workout id in the given week ("qp-gym-w2-b" → "b"), whatever the equipment. */
function slotIn(workoutId: string, week: number): QuickSlot | undefined {
  return new RegExp(`^qp-[a-z]+-w${week}-([a-d])$`).exec(workoutId)?.[1] as QuickSlot | undefined;
}

/** A plan slot finished since this Monday. */
export function quickSlotDoneThisWeek(profile: Profile, week: number, slot: QuickSlot, date = new Date()) {
  const monday = mondayOf(date);
  return profile.completed.some((c) => slotIn(c.workoutId, week) === slot && new Date(c.date) >= monday);
}

/** Finished at least once since this Monday (program days repeat every 4 weeks). */
export function doneThisWeek(profile: Profile, id: string) {
  const monday = mondayOf(new Date());
  return profile.completed.some((c) => c.workoutId === id && new Date(c.date) >= monday);
}

export type TodayPlan = { today: Session; tomorrow: Session; doneToday: boolean; locked: boolean };

/** The single answer to "what do I do today?" used by the Today tab and the workout player. */
export function todayPlan(profile: Profile): TodayPlan | null {
  const now = new Date();
  const todayKey = dayKey(now);
  const doneToday = (id: string) => profile.completed.some((c) => c.workoutId === id && dayKey(c.date) === todayKey);

  if (userTrack(profile) === 'her') {
    const today = herSession(profile, now);
    const tomorrow = herSession(profile, addDays(now, 1));
    return { today, tomorrow, doneToday: doneToday(today.id), locked: !canUse(today, profile) };
  }

  if (userTrack(profile) === 'split') {
    const tomorrowDate = addDays(now, 1);
    const today = fromProgramDay(programDay(currentProgramWeek(profile, now), todayName(now)));
    const tomorrow = fromProgramDay(programDay(currentProgramWeek(profile, tomorrowDate), todayName(tomorrowDate)));
    return { today, tomorrow, doneToday: doneToday(today.id), locked: !canUse(today, profile) };
  }

  // Quick workouts follow the 4-Week Plan: this week's next unfinished workout, then rest.
  const a = profile.answers;
  const equipment = a?.equipment ?? 'none';
  const slots = quickSlotsFor(planDays(a));
  const { week, cycle } = currentQuickWeek(profile, now);
  const session = (w: number, s: QuickSlot, c: number) => {
    const d = quickPlanDay(equipment, w, s);
    return d ? fromQuickPlanDay(d, profile, c) : QUICK_REST;
  };
  const done = (s: QuickSlot) => quickSlotDoneThisWeek(profile, week, s, now);
  const finishedToday = [...profile.completed]
    .reverse()
    .find((c) => dayKey(c.date) === todayKey && slotIn(c.workoutId, week));
  const todaySlot = finishedToday ? slotIn(finishedToday.workoutId, week) : slots.find((s) => !done(s));
  const today = todaySlot ? session(week, todaySlot, cycle) : QUICK_REST;

  const tomorrowDate = addDays(now, 1);
  let tomorrow: Session;
  if (tomorrowDate.getDay() === 1) {
    const next = currentQuickWeek(profile, tomorrowDate);
    tomorrow = session(next.week, slots[0], next.cycle);
  } else {
    const left = slots.find((s) => s !== todaySlot && !done(s));
    tomorrow = left ? session(week, left, cycle) : QUICK_REST;
  }
  return { today, tomorrow, doneToday: !!finishedToday, locked: !canUse(today, profile) };
}
