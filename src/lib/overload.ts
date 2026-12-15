/**
 * Progressive overload hints, from the ACSM position stand "Progression Models in Resistance
 * Training for Healthy Adults" (2009): once you can do 1–2 more reps than the target, add about
 * 2–10% to the weight. Dumbbells usually go up in 2.5 lb steps, so a step that would be more
 * than 10% (common with light dumbbells) means adding reps first instead.
 */
export const LOAD_STEP_LB = 2.5;
const TARGET_INCREASE = 0.05;
const MAX_INCREASE = 0.1;

export type OverloadHint =
  | { kind: 'weight'; next: number }
  /** The next dumbbell up is too big a jump, so add 1–2 reps per set first. */
  | { kind: 'reps' };

export function overloadHint(lastLb: number): OverloadHint | null {
  if (!(lastLb > 0)) return null;
  const next = Math.ceil((lastLb * (1 + TARGET_INCREASE)) / LOAD_STEP_LB) * LOAD_STEP_LB;
  const step = Math.max(next, lastLb + LOAD_STEP_LB);
  if ((step - lastLb) / lastLb > MAX_INCREASE) return { kind: 'reps' };
  return { kind: 'weight', next: step };
}

/** The line the workout player shows under a lift you've logged before. */
export function overloadLine(lastLb: number) {
  const hint = overloadHint(lastLb);
  if (!hint) return null;
  if (hint.kind === 'weight')
    return `Last time: ${lastLb} lb. If you got every rep with good form, try ${hint.next} lb today.`;
  return `Last time: ${lastLb} lb. If every rep felt solid, stay at ${lastLb} lb and add 1–2 reps to each set before going heavier.`;
}
