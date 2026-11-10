/** Local calendar day as "YYYY-MM-DD", so streaks follow the user's own midnight. */
export function dayKey(date: Date | string) {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Whole calendar days from one "YYYY-MM-DD" day key to another date. */
export function daysSince(key: string, now = new Date()) {
  const [y, m, d] = key.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.round((today.getTime() - start.getTime()) / (24 * 3600 * 1000));
}

/** Midnight on the Monday of the week containing `date`. */
export function mondayOf(date: Date | string) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}
