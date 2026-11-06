import type { AnimationObject } from 'lottie-react-native';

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
export type ExerciseDemoSource = { kind: 'lottie'; source: AnimationObject } | { kind: 'video'; source: number };

export const lottie = (source: AnimationObject): ExerciseDemoSource => ({ kind: 'lottie', source });
export const video = (source: number): ExerciseDemoSource => ({ kind: 'video', source });

const DEMOS: Record<string, ExerciseDemoSource> = {
  // 'bodyweight squats': lottie(require('../../assets/exercises/bodyweight-squats.json')),
};

/** Moves that can share another move's demo. */
const ALIASES: Record<string, string> = {
  'jumping jacks (or step jacks)': 'jumping jacks',
};

/** The bundled demo for an exercise, if there is one. */
export function demoFor(exerciseName: string): ExerciseDemoSource | undefined {
  const key = exerciseName.trim().toLowerCase();
  return DEMOS[key] ?? DEMOS[ALIASES[key] ?? ''];
}
