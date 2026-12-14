import type { Profile } from '@/data/types';

// Browsers don't get scheduled reminders; they only work in the phone app.
export const REMINDERS_SUPPORTED = false;

export async function enableReminders() {
  return false;
}

export async function scheduleReminders(_profile: Profile) {}

export async function remindersAllowed() {
  return false;
}

export async function scheduledReminders(): Promise<Date[]> {
  return [];
}

export async function sendTestReminder(_seconds = 5) {
  return false;
}

export function onRemindersChanged(_listener: () => void) {
  return () => {};
}
