import * as WebBrowser from 'expo-web-browser';

import type { Exercise } from '@/data/workouts';

/**
 * Opens a demo video for an exercise in the in-app browser.
 * Uses the exercise's own `video` link when set (e.g. one you filmed yourself),
 * otherwise a YouTube search for beginner form videos of that move.
 */
export function openExerciseVideo(exercise: Pick<Exercise, 'name' | 'video'>) {
  const url =
    exercise.video ??
    `https://www.youtube.com/results?search_query=${encodeURIComponent(
      `how to do ${exercise.name} proper form for beginners`
    )}`;
  return WebBrowser.openBrowserAsync(url);
}
