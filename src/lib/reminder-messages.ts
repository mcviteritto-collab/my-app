import { goalById } from '@/data/goals';
import type { Profile } from '@/data/types';
import { dayKey, daysSince } from '@/lib/dates';
import { userTrack } from '@/lib/today';

export type ReminderMessage = { title: string; body: string };

/** Picks a different wording each day so the reminders don't feel copy-pasted. */
function pick<T>(options: T[], date: Date) {
  return options[(date.getDate() + date.getMonth()) % options.length];
}

/**
 * The reminder for the day `date`, assuming the user does nothing new before then.
 * It gets more urgent (but never guilt-trippy) the longer it's been since the last workout.
 * Returns null when no reminder is needed (already trained that day).
 */
export function reminderFor(profile: Profile, date: Date): ReminderMessage | null {
  if (profile.completed.some((c) => dayKey(c.date) === dayKey(date))) return null;

  const name = profile.answers ? goalById(profile.answers.goal).title.toLowerCase() : null;
  const goal = name ? `your goal to ${name}` : 'your goal';
  const last = profile.completed.at(-1);

  if (userTrack(profile) === 'split' && date.getDay() === 0) {
    return {
      title: '🙏 Rest day',
      body: 'Recover, spend time in the Word and tap “I prayed today” to keep your Grace Streak.',
    };
  }

  if (!last) {
    return pick(
      [
        { title: '💪 Your first workout is waiting', body: 'Just 10 minutes today. Start small and God will meet you there.' },
        { title: '🌅 Today is day one', body: `Every journey starts with one workout. Let’s take the first step toward ${goal}.` },
        { title: '🔥 Ready when you are', body: 'No experience needed. Open the app and we’ll tell you exactly what to do.' },
      ],
      date
    );
  }

  const gap = daysSince(dayKey(last.date), date);

  if (gap <= 1) {
    return pick(
      [
        { title: '🔥 Keep the fire going', body: 'You trained yesterday. Show up again today and keep your Grace Streak growing.' },
        { title: '💪 Back-to-back wins', body: `Yesterday counted. Today builds on it. Let’s keep moving toward ${goal}.` },
        { title: '⚡ Momentum is real', body: 'You’re on a roll. One more workout today, then rest easy.' },
      ],
      date
    );
  }
  if (gap === 2) {
    return {
      title: '⏳ Don’t let it slip',
      body: 'Two days since your last workout. Miss today and your Grace Streak could reset. Let’s go!',
    };
  }
  if (gap <= 6) {
    return pick(
      [
        { title: `💪 It’s been ${gap} days`, body: `Let’s get back in the groove. A short workout today puts you back on track for ${goal}.` },
        { title: '👟 Time to lace up', body: `${gap} days off is plenty of rest. Your body is ready. Let’s hit the gym!` },
        { title: '🙌 Don’t lose your progress', body: `It’s been ${gap} days. Just 20 minutes today keeps you moving toward ${goal}.` },
      ],
      date
    );
  }
  if (gap <= 11) {
    return pick(
      [
        { title: '👊 It’s been a week', body: `No guilt, just a fresh start. Hit the gym today and get back to ${goal}.` },
        { title: `⏰ ${gap} days since your last workout`, body: 'Don’t forget to hit the gym! One workout today and you’re back.' },
        { title: '💪 We miss you', body: `It’s been ${gap} days. You’re stronger than you think. Let’s get it today.` },
      ],
      date
    );
  }
  if (gap <= 13) {
    return {
      title: '⏰ Almost 2 weeks since your last workout',
      body: `Let’s get back into the groove and hit ${goal}. Today’s the day!`,
    };
  }
  const weeks = Math.floor(gap / 7);
  return pick(
    [
      {
        title: '🙏 His mercies are new every morning',
        body: `It’s been ${weeks} weeks. Lamentations 3:22–23. Start fresh today: one workout is all it takes.`,
      },
      {
        title: `💪 ${weeks} weeks off? Let’s change that`,
        body: `“I can do all things through Christ which strengtheneth me.” Philippians 4:13. Start with 10 minutes.`,
      },
    ],
    date
  );
}
