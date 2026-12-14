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

/** Identifier of the one-off test reminder, so a reschedule leaves it alone. */
const TEST_ID = 'test-reminder';

/** True when the phone allows this app's notifications. */
export async function remindersAllowed() {
  return (await Notifications.getPermissionsAsync()).granted;
}

/**
 * The reminders the phone actually has scheduled, soonest first, read back from the system
 * (not from our settings), so the screen can show that a reminder really is set.
 */
export async function scheduledReminders(): Promise<Date[]> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all
    .filter((r) => r.identifier !== TEST_ID)
    .map((r) => {
      const at: unknown = r.content.data?.at;
      return typeof at === 'string' ? new Date(at) : null;
    })
    .filter((d): d is Date => !!d && !Number.isNaN(d.getTime()))
    .sort((x, y) => x.getTime() - y.getTime());
}

/** Sends one sample reminder in a few seconds, so people can see it really arrives. */
export async function sendTestReminder(seconds = 5) {
  if (!(await enableReminders())) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: TEST_ID,
    content: { title: '🔔 Test reminder', body: 'Reminders are working. You’ll get your daily nudge at the time you picked.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, channelId: 'reminders' },
  });
  return true;
}

const listeners = new Set<() => void>();

/** Called after every reschedule, so the reminder screen can re-read what's scheduled. */
export function onRemindersChanged(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The reschedule in progress. Each new one waits for it, so two can't mix and leave duplicates. */
let queue: Promise<void> = Promise.resolve();

/**
 * Replaces all scheduled reminders with fresh ones based on the profile right now.
 * Called whenever the app opens, a workout is logged or the settings change.
 */
export function scheduleReminders(profile: Profile, now = new Date()) {
  const run = queue.then(() => replaceReminders(profile, now)).finally(() => listeners.forEach((l) => l()));
  queue = run.catch(() => {});
  return run;
}

async function replaceReminders(profile: Profile, now: Date) {
  // Everything except a test reminder that's still on its way.
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((r) => r.identifier !== TEST_ID)
      .map((r) => Notifications.cancelScheduledNotificationAsync(r.identifier))
  );
  const settings = profile.reminders;
  if (!settings?.on) return;
  if (!(await remindersAllowed())) return;

  for (const offset of DAYS_AHEAD) {
    const at = addDays(now, offset);
    at.setHours(settings.hour, settings.minute ?? 0, 0, 0);
    if (at <= now) continue;
    const message = reminderFor(profile, at);
    if (!message) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: message.title, body: message.body, data: { at: at.toISOString() } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'reminders' },
    });
  }
}
