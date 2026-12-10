import { FIXED, lines, type CoachLine } from '@/data/coach-script';
import type { Session, SessionMove } from '@/lib/today';

/**
 * Turns a workout into the coach's step-by-step plan: every set of every move, and the rests
 * between them, with what the coach says as each step starts.
 */

export type CoachTarget =
  /** Reps: the member taps "Set done" when finished. */
  | { kind: 'reps'; label: string; lines: CoachLine[] }
  /** Timed: the coach counts down and moves on by itself. `switchAt` = seconds in to say "Switch sides". */
  | { kind: 'time'; label: string; lines: CoachLine[]; seconds: number; switchAt?: number };

export type WorkStep = {
  kind: 'work';
  index: number;
  block: string;
  move: SessionMove;
  /** Same key the workout screen uses for its checklist ("blockIndex-moveIndex"). */
  moveKey: string;
  set: number;
  of: number;
  unit: 'set' | 'round';
  target: CoachTarget;
  /** The move's last set or round: finishing it checks the move off. */
  lastOfMove: boolean;
  /** What the coach says as the step starts, in order. */
  intro: CoachLine[];
};

export type RestStep = { kind: 'rest'; index: number; seconds: number };
export type CoachStep = WorkStep | RestStep;

const DEFAULT_REST = 60;
const QUICK_MOVE_REST = 30;
const WARM_UP_REST = 30;

/** Splits an amount like "4×12 each leg", "30 s each side", "×12 (6 each side)" or "3 sets". */
export function parseAmount(raw: string): { sets: number | null; target: CoachTarget } {
  const amount = raw.trim();
  const paren = amount.match(/\(([^)]*)\)/)?.[1] ?? '';
  let main = amount.replace(/\s*\([^)]*\)/, '').trim();
  let sets: number | null = null;
  let label = amount;

  const setsTimes = main.match(/^(\d+)\s*[×x]\s*(.*)$/i);
  if (setsTimes) {
    sets = Number(setsTimes[1]);
    main = setsTimes[2].trim();
    label = amount.replace(/^\d+\s*[×x]\s*/i, '');
  } else if (main.startsWith('×')) {
    main = main.slice(1).trim();
    label = amount.slice(1).trim();
  }
  const setsOnly = main.match(/^(\d+)\s+sets?$/i);
  if (setsOnly) {
    sets = Number(setsOnly[1]);
    main = 'max';
    label = 'Max reps';
  }

  // A bare "each" at the end ("45 sec each") means each side.
  if (/\beach$/i.test(main)) main = `${main} side`;
  const sidePart = (main.match(/each (leg|side|arm|way)/i) ?? paren.match(/each (leg|side|arm|way)/i))?.[1];
  const side = sidePart ? lines.each(sidePart.toLowerCase()) : null;

  const time = main.match(/^(\d+)(?:\s*[–-]\s*\d+)?\s*(s|sec|secs|seconds?|min|mins|minutes?)\b/i);
  if (time) {
    const base = Number(time[1]) * (/^m/i.test(time[2]) ? 60 : 1);
    const perSideInMain = /each (leg|side|arm|way)/i.test(main);
    const seconds = perSideInMain ? base * 2 : base;
    const switchAt = perSideInMain ? base : side ? Math.round(base / 2) : undefined;
    return {
      sets,
      target: { kind: 'time', label, seconds, switchAt, lines: side ? [lines.time(base), side] : [lines.time(base)] },
    };
  }

  if (/failure/i.test(main)) return { sets, target: { kind: 'reps', label: 'To failure', lines: [FIXED.repsFailure] } };
  if (/max/i.test(main)) return { sets, target: { kind: 'reps', label: 'Max reps', lines: [FIXED.repsMax] } };

  // "×12 (6 each side)": say the per-side number.
  const perSide = paren.match(/(\d+)\s+each (leg|side|arm|way)/i);
  const range = main.match(/^(\d+)\s*[–-]\s*(\d+)/);
  const single = main.match(/^(\d+)/);
  const repLine = perSide
    ? lines.reps(Number(perSide[1]))
    : range
      ? lines.repRange(Number(range[1]), Number(range[2]))
      : single
        ? lines.reps(Number(single[1]))
        : null;
  const spoken = [repLine, side].filter((l): l is CoachLine => l !== null);
  const repLabel = /^\d+$/.test(label) ? `${label} reps` : /^\d+\s*[–-]\s*\d+$/.test(label) ? `${label} reps` : label;
  return { sets, target: { kind: 'reps', label: repLabel, lines: spoken } };
}

/** "Rest 1 min 30 s between supersets." → 90. "Rest 60–90 s" → 60. */
export function restFromNote(note?: string): number | null {
  const m = note?.match(/Rest (\d+)(?:\s*[–-]\s*\d+)?\s*(s|sec|min)\w*(?:\s*(\d+)\s*s)?/i);
  if (!m) return null;
  return Number(m[1]) * (/^m/i.test(m[2]) ? 60 : 1) + Number(m[3] ?? 0);
}

export function buildCoachPlan(session: Session): CoachStep[] {
  const steps: CoachStep[] = [];
  let lastWork: WorkStep | null = null;

  const rest = (seconds: number) => {
    if (seconds > 0 && steps.length > 0 && steps[steps.length - 1].kind === 'work') {
      steps.push({ kind: 'rest', index: steps.length, seconds });
    }
  };

  const work = (
    block: string,
    move: SessionMove,
    moveKey: string,
    set: number,
    of: number,
    unit: 'set' | 'round',
    lastOfMove: boolean,
  ) => {
    const { target } = parseAmount(move.amount);
    const intro: CoachLine[] = [];
    const sameMove = lastWork?.moveKey === moveKey;
    const noRestBefore = steps.length > 0 && steps[steps.length - 1].kind === 'work';
    if (noRestBefore && !sameMove) intro.push(FIXED.straightIn);
    if (!sameMove) intro.push(moveKey === 'warm-up' ? FIXED.warmUp : lines.move(move.name));
    // Later moves of a superset or circuit round: the set number was just said for the first move.
    const sameRound = noRestBefore && !sameMove && lastWork?.block === block && lastWork?.set === set;
    if (of > 1 && !sameRound) intro.push(lines.setOf(set, of, unit));
    intro.push(...target.lines);
    const step: WorkStep = { kind: 'work', index: steps.length, block, move, moveKey, set, of, unit, target, lastOfMove, intro };
    steps.push(step);
    lastWork = step;
  };

  if (session.rest) return steps;

  if (session.warmUp) {
    work('Warm up', { name: 'Warm up', amount: '2 min' }, 'warm-up', 1, 1, 'set', true);
    rest(WARM_UP_REST);
  }

  const setRest = restFromNote(session.note) ?? DEFAULT_REST;

  if (session.kind === 'quick') {
    // One circuit: every move in order, then repeat for the rounds.
    const b = session.blocks[0];
    const rounds = Number(b?.label.match(/(\d+)\s+rounds?/)?.[1] ?? 1);
    for (let r = 1; r <= rounds; r++) {
      b.moves.forEach((mv, mi) => {
        work(b.label, mv, `0-${mi}`, r, rounds, 'round', r === rounds);
        rest(mi === b.moves.length - 1 ? DEFAULT_REST : QUICK_MOVE_REST);
      });
    }
  } else {
    session.blocks.forEach((b, bi) => {
      const parsed = b.moves.map((mv) => parseAmount(mv.amount));
      if (/^superset/i.test(b.label)) {
        // Both moves back to back, then rest, for each set.
        const sets = Math.max(...parsed.map((p) => p.sets ?? 1));
        for (let s = 1; s <= sets; s++) {
          b.moves.forEach((mv, mi) => {
            const own = parsed[mi].sets ?? 1;
            if (s <= own) work(b.label, mv, `${bi}-${mi}`, s, own, 'set', s === own);
          });
          rest(setRest);
        }
      } else if (/circuit|repeat|hiit/i.test(b.label)) {
        // Each move once per round, no rest between moves, rest between rounds.
        const rounds = Number(b.label.match(/repeat (\d+)/i)?.[1] ?? 1);
        for (let r = 1; r <= rounds; r++) {
          b.moves.forEach((mv, mi) => work(b.label, mv, `${bi}-${mi}`, r, rounds, 'round', r === rounds));
          rest(DEFAULT_REST);
        }
      } else {
        // Warm-up, finisher, cardio, cool-down: each move's own sets.
        b.moves.forEach((mv, mi) => {
          const sets = parsed[mi].sets ?? 1;
          for (let s = 1; s <= sets; s++) {
            work(b.label, mv, `${bi}-${mi}`, s, sets, 'set', s === sets);
            if (s < sets) rest(DEFAULT_REST);
          }
        });
        rest(/warm/i.test(b.label) ? WARM_UP_REST : setRest);
      }
    });
  }

  while (steps.length > 0 && steps[steps.length - 1].kind === 'rest') steps.pop();
  return steps;
}

/** Every line a workout's plan can say (for making recordings). */
export function planLines(steps: CoachStep[]): CoachLine[] {
  const out: CoachLine[] = [];
  for (const s of steps) {
    if (s.kind === 'work') out.push(...s.intro);
    else out.push(lines.rest(s.seconds));
  }
  return out;
}
