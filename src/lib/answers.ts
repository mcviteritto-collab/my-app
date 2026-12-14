import type { Answers, DaysPerWeek, Equipment, GoalId, Level, Minutes } from '@/data/types';

/**
 * The sign-up quiz lets people pick more than one answer for goals, equipment, workout length
 * and days a week. The plan logic still works from one value per question, chosen here:
 * - goal: the first one picked is the main goal; the others add to it (workout matching, starter goals).
 * - equipment: the best they have, since a gym covers dumbbells and bodyweight too.
 * - minutes: the longest session picked, so the plan has room for it.
 * - daysPerWeek: the fewest days picked, as the weekly target, so the streak stays reachable.
 *   The 4-Week Plan offers workouts for the most days picked (see planDays).
 */

export const EQUIPMENT_RANK: Record<Equipment, number> = { none: 0, dumbbells: 1, gym: 2 };

/** Every goal picked, main goal first. Answers saved before multi-pick only have `goal`. */
export function goalsOf(a: Pick<Answers, 'goal' | 'goals'>): GoalId[] {
  return a.goals?.length ? a.goals : [a.goal];
}

export function equipmentOf(a: Pick<Answers, 'equipment' | 'equipmentAll'>): Equipment[] {
  return a.equipmentAll?.length ? a.equipmentAll : [a.equipment];
}

export function minutesOf(a: Pick<Answers, 'minutes' | 'minutesAll'>): Minutes[] {
  return a.minutesAll?.length ? a.minutesAll : [a.minutes];
}

export function daysOf(a: Pick<Answers, 'daysPerWeek' | 'daysAll'>): DaysPerWeek[] {
  return a.daysAll?.length ? a.daysAll : [a.daysPerWeek];
}

/** The most days picked: how many workouts the week's plan offers. */
export function planDays(a: Pick<Answers, 'daysPerWeek' | 'daysAll'> | null | undefined, fallback = 3) {
  return a ? Math.max(...daysOf(a)) : fallback;
}

/** Workouts are tagged Beginner or Next step; anyone who has trained before gets Next step. */
export function workoutLevel(level: Level): 'brand-new' | 'some-experience' {
  return level === 'brand-new' ? 'brand-new' : 'some-experience';
}

export function isExperienced(level: Level) {
  return level !== 'brand-new';
}

/** The quiz's lists, before the single values are worked out. */
export type AnswerDraft = {
  goals: GoalId[];
  bulk?: boolean;
  level?: Level;
  equipmentAll: Equipment[];
  minutesAll: Minutes[];
  daysAll: DaysPerWeek[];
};

export function draftFrom(a: Answers | null | undefined): AnswerDraft {
  if (!a) return { goals: [], equipmentAll: [], minutesAll: [], daysAll: [] };
  return {
    goals: goalsOf(a),
    bulk: a.bulk,
    level: a.level,
    equipmentAll: equipmentOf(a),
    minutesAll: minutesOf(a),
    daysAll: daysOf(a),
  };
}

/** Turns the quiz's lists into saved answers. Every list must have at least one pick. */
export function finalizeAnswers(d: AnswerDraft): Answers {
  const equipmentAll = [...d.equipmentAll].sort((x, y) => EQUIPMENT_RANK[x] - EQUIPMENT_RANK[y]);
  const minutesAll = [...d.minutesAll].sort((x, y) => x - y);
  const daysAll = [...d.daysAll].sort((x, y) => x - y);
  const goal = d.goals[0];
  return {
    goal,
    goals: d.goals,
    level: d.level ?? 'brand-new',
    equipment: equipmentAll[equipmentAll.length - 1],
    equipmentAll,
    minutes: minutesAll[minutesAll.length - 1],
    minutesAll,
    daysPerWeek: daysAll[0],
    daysAll,
    // Bulk mode means gaining weight, so it's only on for Build strength without Lose weight.
    bulk: bulkAllowed(d.goals) && !!d.bulk,
  };
}

/** Bulk is only asked for Build strength, and not when Lose weight is picked too. */
export function bulkAllowed(goals: GoalId[]) {
  return goals.includes('build-muscle') && !goals.includes('lose-weight');
}

/** Toggles one pick in a list, keeping the order they were picked in. */
export function togglePick<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** "30 min", "1 hour", "2 hours". */
export function minutesLabel(m: number) {
  if (m < 60) return `${m} min`;
  const h = m / 60;
  return h === 1 ? '1 hour' : `${h} hours`;
}

/** "30 min" or "30 min to 1 hour" when several lengths were picked. */
export function minutesRangeLabel(a: Pick<Answers, 'minutes' | 'minutesAll'>) {
  const all = minutesOf(a);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  return lo === hi ? minutesLabel(hi) : `${minutesLabel(lo)} to ${minutesLabel(hi)}`;
}

/** "3 days a week" or "3 to 5 days a week". */
export function daysRangeLabel(a: Pick<Answers, 'daysPerWeek' | 'daysAll'>) {
  const all = daysOf(a);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  return lo === hi ? `${lo} days a week` : `${lo} to ${hi} days a week`;
}
