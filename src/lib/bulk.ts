import type { Profile } from '@/data/types';

export function bulkOn(profile: Profile) {
  return !!profile.answers?.bulk;
}

export function latestWeight(profile: Profile) {
  return profile.weighIns.at(-1)?.lb ?? null;
}

/** Due if there's no check-in in the last 6 days. */
export function weighInDue(profile: Profile, now = new Date()) {
  const last = profile.weighIns.at(-1);
  if (!last) return true;
  return now.getTime() - new Date(last.date).getTime() >= WEEK - 24 * 3600 * 1000;
}

export type BulkTrend = { gained: number; perWeek: number; advice: string } | null;

const WEEK = 7 * 24 * 3600 * 1000;

/**
 * Pounds gained over the last ~4 weeks and the weekly rate, with what to do next. The aim is
 * 0.25–0.5% of bodyweight a week (Iraki et al., Sports 2019), e.g. about 0.4–0.8 lb at 160 lb.
 */
export function bulkTrend(profile: Profile): BulkTrend {
  const w = profile.weighIns;
  if (w.length < 2) return null;
  const last = w[w.length - 1];
  const cutoff = new Date(last.date).getTime() - 4 * WEEK;
  // Earliest check-in in the window, but never the latest one itself.
  const first = w.slice(0, -1).find((x) => new Date(x.date).getTime() >= cutoff) ?? w[w.length - 2];
  const weeks = (new Date(last.date).getTime() - new Date(first.date).getTime()) / WEEK;
  if (weeks < 0.5) return null;
  const gained = Math.round((last.lb - first.lb) * 10) / 10;
  const perWeek = Math.round((gained / weeks) * 10) / 10;
  const low = last.lb * 0.0025;
  const high = last.lb * 0.005;
  const advice =
    perWeek < low
      ? 'Gaining slowly. Add about 250 calories a day, like an extra snack or a shake.'
      : perWeek <= high
        ? 'Right on track. Slow and steady gains are mostly muscle.'
        : 'Gaining fast. Cut about 250 calories a day so it’s more muscle than fat.';
  return { gained, perWeek, advice };
}
