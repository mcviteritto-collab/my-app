import type { Profile } from '@/data/types';
import { addDays, dayKey } from '@/lib/dates';

/** Days the user trained or logged their verse & prayer. */
export function activeDays(profile: Profile) {
  return new Set([...profile.completed.map((c) => dayKey(c.date)), ...profile.faithDays]);
}

export type GraceStreak = {
  /** Active days in the current streak. */
  days: number;
  todayDone: boolean;
  /** Yesterday was missed: today is the grace day, miss it and the streak resets. */
  onGrace: boolean;
};

/**
 * Grace Streak: miss one day and the streak survives (a grace day);
 * miss two in a row and it starts over.
 */
export function graceStreak(profile: Profile, now = new Date()): GraceStreak {
  const active = activeDays(profile);
  const todayDone = active.has(dayKey(now));
  let days = todayDone ? 1 : 0;
  let misses = 0;
  for (let i = 1; i <= 730; i++) {
    if (active.has(dayKey(addDays(now, -i)))) {
      days++;
      misses = 0;
    } else if (++misses >= 2) {
      break;
    }
  }
  const onGrace = !todayDone && days > 0 && !active.has(dayKey(addDays(now, -1)));
  return { days, todayDone, onGrace };
}

export function streakMessage(s: GraceStreak) {
  if (s.todayDone) return 'Today counts! Come back tomorrow to keep it growing.';
  if (s.onGrace) return 'You used a grace day yesterday. Train or pray today to keep your streak.';
  if (s.days > 0) return 'Train or pray today to add to your streak.';
  return 'Train or pray today to start your streak. Miss a day? Grace covers you. Just never miss two.';
}
