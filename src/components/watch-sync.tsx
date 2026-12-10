import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useSession } from '@/context/session';
import { dayKey } from '@/lib/dates';
import { readJSON, writeJSON } from '@/lib/storage';
import { buildWatchPlan, onWatchMessage, sendWatchPlan, takeWatchWorkouts, watchSupported } from '@/lib/watch';

// Watch workouts already counted, so a resend never counts twice.
const SEEN_KEY = 'watch:seen';

/**
 * Keeps the Apple Watch app in step with the phone: sends today's workout, verse and Grace Streak
 * whenever they change, and counts workouts finished on the watch.
 */
export function WatchSync() {
  const { user, profile, logWatchWorkout } = useSession();
  const ready = !!user && !!profile.answers;
  // Changes when the app comes back to the front, so a new day's plan goes out.
  const [opened, setOpened] = useState(() => Date.now());

  useEffect(() => {
    if (!watchSupported) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setOpened(Date.now());
    });
    return () => sub.remove();
  }, []);

  const today = dayKey(new Date(opened));
  useEffect(() => {
    if (!watchSupported) return;
    sendWatchPlan(ready && user ? buildWatchPlan(profile, user.name) : { v: 1, signedIn: false });
  }, [ready, user, profile, today]);

  useEffect(() => {
    // Signed out, nothing can be saved: leave the workouts waiting on the phone until someone signs in.
    if (!watchSupported || !ready) return;
    const take = () => {
      const fresh = takeWatchWorkouts();
      if (!fresh.length) return;
      const seen = readJSON<string[]>(SEEN_KEY, []);
      for (const w of fresh) {
        if (seen.includes(w.uid)) continue;
        seen.push(w.uid);
        logWatchWorkout(w.workoutId, w.end);
      }
      writeJSON(SEEN_KEY, seen.slice(-200));
    };
    take();
    return onWatchMessage(take);
    // Re-run when the account changes or the app comes back to the front; logWatchWorkout is
    // recreated every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?.id, opened]);

  return null;
}
