import type { Profile } from '@/data/types';

/** Workouts finished since the most recent Monday. */
export function workoutsThisWeek(profile: Profile) {
  const now = new Date();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return profile.completed.filter((c) => new Date(c.date) >= monday).length;
}

/** Free users can open free items; paid plans unlock everything. */
export function canUse(item: { free: boolean }, profile: Profile) {
  return item.free || profile.plan !== 'free';
}
