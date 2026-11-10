/**
 * Apple Health / Health Connect bridge. This default file is used on web,
 * where there is no health store; health.ios.ts and health.android.ts replace it on phones.
 * Watches (Apple Watch, Galaxy/Pixel Watch) sync into these stores, so the app reads and writes there.
 */

export type HealthWorkout = { title: string; kind: 'strength' | 'hiit' | 'other'; start: Date; end: Date };

/** Name shown in the app, e.g. "Apple Health". null = not available on this platform/build. */
export const HEALTH_NAME: string | null = null;

/** Why health sync isn't available here, shown in Profile. */
export function healthUnavailableReason(): string {
  return 'Watch sync works in the phone app, not on the web.';
}

/** Asks the user for permission. Resolves true when connected. */
export async function connectHealth(): Promise<boolean> {
  return false;
}

/** Today's steps (from the phone or watch), or null if unavailable. */
export async function todaySteps(): Promise<number | null> {
  return null;
}

/** Saves a finished workout so it shows in the watch's activity history. */
export async function saveWorkoutToHealth(_workout: HealthWorkout): Promise<void> {}
