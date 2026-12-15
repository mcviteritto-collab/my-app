import type { AnimationObject } from 'lottie-react-native';

import type { FigureMoveId } from '@/data/figure-moves';
import { MOVE_VIDEOS, NEW_MOVE_NAMES } from '@/data/move-videos';
import { MUSCLE_DEMOS, type MuscleDemo } from '@/data/muscle-demos';

/**
 * Animated exercise demos that ship inside the app.
 *
 * Every exercise in the app plays one of our own animations, matched by name below.
 * Moves whose 3D trainer video is finished (src/data/move-videos.ts) play that video;
 * the rest play the drawn trainer (src/data/figure-moves.ts) until their video is ready.
 * Lottie or MP4 files from outside can still be added for a move if wanted:
 *   'bodyweight squats': lottie(require('../../assets/exercises/bodyweight-squats.json')),
 *   'bodyweight squats': video(require('../../assets/exercises/bodyweight-squats.mp4')),
 * Only add files you own or have a commercial license for.
 *
 * Any exercise without a match still opens a YouTube search, so new moves never break.
 */
export type ExerciseDemoSource = (
  | { kind: 'lottie'; source: AnimationObject }
  | { kind: 'video'; source: number }
  /** Our own animated trainer: free, tiny, in our brand style. */
  | { kind: 'figure'; move: FigureMoveId }
  /** The 3D trainer with the worked muscles lit up, from three angles. */
  | { kind: 'glow'; demo: MuscleDemo }
) & {
  /** A free evaluation sample, not yet covered by a commercial license. */
  sample?: boolean;
};

export const lottie = (source: AnimationObject): ExerciseDemoSource => ({ kind: 'lottie', source });
export const video = (source: number): ExerciseDemoSource => ({ kind: 'video', source });
const figure = (move: FigureMoveId): ExerciseDemoSource => ({ kind: 'figure', move });

/** Exercise name (lowercase, after `normalize`) → our animation. */
const MOVES: Record<string, FigureMoveId> = {
  // Legs
  'bodyweight squats': 'bodyweight-squat',
  squats: 'bodyweight-squat',
  'chair squats': 'chair-squat',
  'dumbbell squat': 'dumbbell-squat',
  'goblet squat': 'goblet-squat',
  'barbell squats': 'barbell-squat',
  'jump squats': 'jump-squat',
  'squat jumps': 'jump-squat',
  lunges: 'lunge',
  'reverse lunges': 'lunge',
  'dumbbell lunges': 'dumbbell-lunge',
  'walking lunges with dumbbells': 'dumbbell-lunge',
  'split squat': 'split-squat',
  'bulgarian split squats': 'bulgarian-split-squat',
  'step-ups': 'step-up',
  'box jumps': 'box-jump',
  'leg press': 'leg-press',
  'leg extensions': 'leg-extension',
  'leg curls': 'leg-curl',
  'calf raises': 'calf-raise',
  'seated calf raises': 'seated-calf-raise',
  'glute bridges': 'glute-bridge',
  'hip thrusts': 'hip-thrust',
  // Hinges and back
  'romanian deadlift': 'romanian-deadlift',
  'romanian deadlifts': 'romanian-deadlift',
  deadlifts: 'deadlift',
  'barbell deadlifts': 'deadlift',
  'kettlebell swings': 'kettlebell-swing',
  superman: 'superman',
  'back extensions': 'back-extension',
  'bent-over row': 'bent-over-row',
  'bent-over rows': 'bent-over-row',
  'bent-over dumbbell rows': 'bent-over-row',
  'dumbbell rows': 'bent-over-row',
  'barbell rows': 'barbell-row',
  'bent-over barbell rows': 'barbell-row',
  't-bar rows': 'barbell-row',
  'single-arm row': 'single-arm-row',
  'pull-ups': 'pull-up',
  'wide-grip pull-ups': 'pull-up',
  'lat pulldown': 'lat-pulldown',
  'lat pulldowns': 'lat-pulldown',
  'seated cable row': 'seated-cable-row',
  'seated cable rows': 'seated-cable-row',
  'face pulls': 'face-pull',
  // Chest
  'push-ups': 'push-up',
  'diamond push-ups': 'push-up',
  'incline push-ups': 'incline-push-up',
  'decline push-ups': 'decline-push-up',
  'wall push-ups': 'wall-push-up',
  'bench press': 'bench-press',
  'barbell bench press': 'bench-press',
  'decline bench press': 'bench-press',
  'close-grip bench press': 'bench-press',
  'dumbbell chest press': 'dumbbell-bench-press',
  'incline dumbbell press': 'incline-press',
  'incline bench press': 'incline-barbell-press',
  'floor press': 'floor-press',
  'dumbbell flyes': 'fly',
  'chest flyes': 'fly',
  'incline dumbbell flyes': 'incline-fly',
  'cable flyes': 'cable-fly',
  'cable crossovers': 'cable-fly',
  'dumbbell pullover': 'pullover',
  'dumbbell pullovers': 'pullover',
  'chest press machine': 'chest-press-machine',
  'machine chest press': 'chest-press-machine',
  'cable chest press': 'chest-press-machine',
  dips: 'dips',
  'chest dips': 'dips',
  'tricep dips': 'bench-dip',
  // Shoulders
  'shoulder press': 'shoulder-press',
  'dumbbell shoulder press': 'shoulder-press',
  'seated dumbbell shoulder press': 'seated-dumbbell-press',
  'seated shoulder press': 'seated-dumbbell-press',
  'light shoulder press': 'shoulder-press',
  'arnold press': 'shoulder-press',
  'overhead press': 'barbell-press',
  'overhead shoulder press': 'barbell-press',
  'lateral raises': 'lateral-raise',
  'front raises': 'front-raise',
  'plate front raises': 'plate-front-raise',
  'upright rows': 'upright-row',
  'rear delt flyes': 'rear-delt-fly',
  'reverse flyes': 'rear-delt-fly',
  'shoulder shrugs': 'shrug',
  'dumbbell shrugs': 'shrug',
  'shoulder circles': 'shoulder-roll',
  'arm circles': 'arm-circles',
  // Arms
  'bicep curls': 'curl',
  'dumbbell bicep curls': 'curl',
  'hammer curls': 'curl',
  'barbell curls': 'barbell-curl',
  'reverse curls': 'barbell-curl',
  '21s': 'barbell-curl',
  'cable curls': 'cable-curl',
  'cable bicep curls': 'cable-curl',
  'preacher curls': 'preacher-curl',
  'concentration curls': 'concentration-curl',
  'incline dumbbell curls': 'incline-curl',
  'tricep kickbacks': 'tricep-kickback',
  'overhead tricep extension': 'overhead-tricep-extension',
  'overhead tricep extensions': 'overhead-tricep-extension',
  'tricep pushdowns': 'tricep-pushdown',
  'tricep rope pushdowns': 'tricep-pushdown',
  'cable tricep pushdowns': 'tricep-pushdown',
  'skull crushers': 'skull-crusher',
  // Core
  plank: 'plank',
  'side plank': 'side-plank',
  'mountain climbers': 'mountain-climbers',
  'plank with shoulder taps': 'plank-shoulder-tap',
  'plank with renegade rows': 'renegade-row',
  'dead bug': 'dead-bug',
  'bicycle crunches': 'bicycle-crunch',
  'russian twists': 'russian-twist',
  'leg raises': 'leg-raise',
  'cat-cow stretch': 'cat-cow',
  // Cardio
  'brisk walk': 'walk',
  'walking rest': 'walk',
  'easy pace': 'walk',
  'recovery pace': 'walk',
  'march in place': 'march',
  'stair stepper': 'march',
  'high knees': 'high-knees',
  'fast pace': 'jog',
  'light jogging': 'jog',
  'light cardio': 'jog',
  cardio: 'jog',
  'treadmill warm-up': 'treadmill-walk',
  treadmill: 'treadmill-walk',
  'incline treadmill': 'treadmill-walk',
  'incline treadmill walking': 'treadmill-walk',
  'incline walking': 'treadmill-walk',
  'jumping jacks': 'jumping-jacks',
  'jump rope': 'jump-rope',
  burpees: 'burpee',
  // Stretches
  'standing side reach': 'side-reach',
  stretching: 'side-reach',
  'hamstring stretch': 'hamstring-stretch',
  'hip flexor stretch': 'hip-flexor-stretch',
  'chest opener': 'chest-opener',
  "child's pose": 'childs-pose',
};

/** Files from outside sources (Lottie/MP4), keyed like MOVES. These win over our own animation. */
const FILES: Record<string, ExerciseDemoSource> = {};

/**
 * Lowercase, and drop the extra words that don't change the move:
 * "Jumping jacks (or step jacks)" → "jumping jacks", "Bicep curls, any weight" → "bicep curls",
 * "Push-ups to failure" → "push-ups", "21s with a barbell or dumbbells" → "21s".
 */
export function normalize(name: string) {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/,.*$/, '')
    .replace(/\s+(to failure|with a barbell or dumbbells|with dumbbells)$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Exercises still using an unlicensed sample. Must be empty before a public release. */
export function licenseCheck() {
  return Object.entries(FILES)
    .filter(([, d]) => d.sample)
    .map(([name]) => name);
}

/** The bundled demo for an exercise, if there is one. */
export function demoFor(exerciseName: string): ExerciseDemoSource | undefined {
  const key = normalize(exerciseName);
  if (FILES[key]) return FILES[key];
  // "walking lunges with dumbbells" keeps its dumbbells, so try the full name before trimming.
  const full = exerciseName.trim().toLowerCase();
  const move = NEW_MOVE_NAMES[full] ?? NEW_MOVE_NAMES[key] ?? MOVES[full] ?? MOVES[key];
  if (!move) return undefined;
  if (MUSCLE_DEMOS[move]) return { kind: 'glow', demo: MUSCLE_DEMOS[move] };
  const clip = MOVE_VIDEOS[move];
  if (clip) return video(clip);
  // NEW_MOVE_NAMES only lists moves that already have a video, so anything left is a drawn move.
  return figure(move as FigureMoveId);
}
