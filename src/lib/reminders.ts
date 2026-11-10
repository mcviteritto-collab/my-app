import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { Profile } from '@/data/types';
import { addDays } from '@/lib/dates';
import { reminderFor } from '@/lib/reminder-messages';

// On-device reminders (no server). See reminders.web.ts for the browser version.
export const REMINDERS_SUPPORTED = true;

/** Days ahead to schedule. Each is written for that day, so day 12 says "almost 2 weeks". */
const DAYS_AHEAD = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 21, 28];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Asks for permission. Returns false if the user said no. */
export async function enableReminders() {
  if (Platform.OS === 'android') {
    // Android 13+ only shows the permission prompt once a channel exists.
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Daily reminders',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** The reschedule in progress. Each new one waits for it, so two can't mix and leave duplicates. */
let queue: Promise<void> = Promise.resolve();

/**
 * Replaces all scheduled reminders with fresh ones based on the profile right now.
 * Called whenever the app opens, a workout is logged or the settings change.
 */
export function scheduleReminders(profile: Profile, now = new Date()) {
  const run = queue.then(() => replaceReminders(profile, now));
  queue = run.catch(() => {});
  return run;
}

async function replaceReminders(profile: Profile, now: Date) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const settings = profile.reminders;
  if (!settings?.on) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;

  for (const offset of DAYS_AHEAD) {
    const at = addDays(now, offset);
    at.setHours(settings.hour, 0, 0, 0);
    if (at <= now) continue;
    const message = reminderFor(profile, at);
    if (!message) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: message.title, body: message.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'reminders' },
    });
  }
}
