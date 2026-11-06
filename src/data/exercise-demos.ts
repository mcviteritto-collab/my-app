/**
 * Animated demo clips (MoveKit MP4s) that ship inside the app, keyed by exercise name in lowercase.
 *
 * To add a clip:
 *   1. Put the MP4 in assets/exercises/, e.g. assets/exercises/bodyweight-squats.mp4
 *   2. Add a line below:  'bodyweight squats': require('../../assets/exercises/bodyweight-squats.mp4'),
 *
 * Any exercise without a clip here still opens a YouTube search, so clips can be added a few at a time.
 * (MoveKit's license allows using clips inside the app, but not sharing the raw files.)
 */
const DEMOS: Record<string, number> = {
  // 'bodyweight squats': require('../../assets/exercises/bodyweight-squats.mp4'),
};

/** Moves that can share another move's clip. */
const ALIASES: Record<string, string> = {
  'jumping jacks (or step jacks)': 'jumping jacks',
};

/** The bundled demo clip for an exercise, if there is one. */
export function demoFor(exerciseName: string): number | undefined {
  const key = exerciseName.trim().toLowerCase();
  return DEMOS[key] ?? DEMOS[ALIASES[key] ?? ''];
}
