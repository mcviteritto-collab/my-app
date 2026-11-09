import type { AnimationObject } from 'lottie-react-native';

import type { FigureMoveId } from '@/data/figure-moves';

/**
 * Animated exercise demos that ship inside the app, keyed by exercise name in lowercase.
 * Our main source is the Vector Fitness Exercises Lottie library (licensed separately for
 * commercial use, not the free LottieFiles samples). MP4 clips work too.
 *
 * To add one:
 *   1. Put the file in assets/exercises/, e.g. assets/exercises/bodyweight-squats.json
 *   2. Add a line below:
 *        'bodyweight squats': lottie(require('../../assets/exercises/bodyweight-squats.json')),
 *      or for a video:
 *        'bodyweight squats': video(require('../../assets/exercises/bodyweight-squats.mp4')),
 *
 * Any exercise without a demo here still opens a YouTube search, so they can be added a few at a time.
 */
export type ExerciseDemoSource = (
  | { kind: 'lottie'; source: AnimationObject }
  | { kind: 'video'; source: number }
  /** Our own animated trainer (src/data/figure-moves.ts): free, tiny, in our brand style. */
  | { kind: 'figure'; move: FigureMoveId }
) & {
  /** A free evaluation sample, not yet covered by our commercial license. */
  sample?: boolean;
};

export const lottie = (source: AnimationObject): ExerciseDemoSource => ({ kind: 'lottie', source });
export const video = (source: number): ExerciseDemoSource => ({ kind: 'video', source });
/** A free Vector Fitness sample from LottieFiles: fine for testing, NOT for the public release. */
const sample = (source: AnimationObject): ExerciseDemoSource => ({ kind: 'lottie', source, sample: true });

/**
 * ⚠️ BEFORE PUBLISHING TO THE APP STORE / GOOGLE PLAY: every `sample(...)` entry below must be
 * replaced with the licensed file (or removed). The creator's free samples are for testing only;
 * commercial use needs their license (vectorfitexercises.com). `licenseCheck()` lists what's left.
 */
const figure = (move: FigureMoveId): ExerciseDemoSource => ({ kind: 'figure', move });

const DEMOS: Record<string, ExerciseDemoSource> = {
  // Our own animations.
  'bodyweight squats': figure('bodyweight-squat'),
  'jumping jacks': figure('jumping-jacks'),
  'glute bridges': figure('glute-bridge'),
  // "Bench One Arm Dumbbell Row Exercise for Back" by Vector Fitness Exercises on LottieFiles.
  'single-arm row': sample(require('../../assets/exercises/single-arm-row.json')),
};

/** Exercises still using an unlicensed sample. Must be empty before a public release. */
export function licenseCheck() {
  return Object.entries(DEMOS)
    .filter(([, d]) => d.sample)
    .map(([name]) => name);
}

/** Moves that can share another move's demo. */
const ALIASES: Record<string, string> = {
  'jumping jacks (or step jacks)': 'jumping jacks',
};

/** The bundled demo for an exercise, if there is one. */
export function demoFor(exerciseName: string): ExerciseDemoSource | undefined {
  const key = exerciseName.trim().toLowerCase();
  return DEMOS[key] ?? DEMOS[ALIASES[key] ?? ''];
}
