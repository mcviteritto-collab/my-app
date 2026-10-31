import { programDay, programDayById, programDayIsFree, todayName, type ProgramDay } from '@/data/program';
import type { GoalId, Profile, Track } from '@/data/types';
import { recommendWorkouts, workoutById, type Workout } from '@/data/workouts';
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

export function sessionById(id: string): Session | undefined {
  const w = workoutById(id);
  if (w) return fromWorkout(w);
  const d = programDayById(id);
  return d ? fromProgramDay(d) : undefined;
}

export function quickMeta(w: Workout) {
  return `${w.minutes} min · ${EQUIPMENT_LABEL[w.equipment]} · ${w.exercises.length} moves`;
}

/** Experienced gym-goers start on the Gym Split; everyone else on quick workouts. */
export function userTrack(profile: Profile): Track {
  if (profile.track) return profile.track;
  const a = profile.answers;
  return a?.equipment === 'gym' && a.level === 'some-experience' ? 'split' : 'quick';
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

  if (userTrack(profile) === 'split') {
    const tomorrowDate = addDays(now, 1);
    const today = fromProgramDay(programDay(currentProgramWeek(profile, now), todayName(now)));
    const tomorrow = fromProgramDay(programDay(currentProgramWeek(profile, tomorrowDate), todayName(tomorrowDate)));
    return { today, tomorrow, doneToday: doneToday(today.id), locked: !canUse(today, profile) };
  }

  // Quick workouts rotate through the ones that fit the user and their plan.
  const usable = recommendWorkouts(profile.answers).filter((w) => canUse(w, profile));
  if (!usable.length) return null;
  const quickDone = profile.completed.filter((c) => workoutById(c.workoutId));
  const last = quickDone.at(-1);
  if (last && dayKey(last.date) === todayKey) {
    const today = sessionById(last.workoutId)!;
    const next = usable[quickDone.length % usable.length];
    return { today, tomorrow: fromWorkout(next), doneToday: true, locked: false };
  }
  const n = quickDone.length;
  return {
    today: fromWorkout(usable[n % usable.length]),
    tomorrow: fromWorkout(usable[(n + 1) % usable.length]),
    doneToday: false,
    locked: false,
  };
}
