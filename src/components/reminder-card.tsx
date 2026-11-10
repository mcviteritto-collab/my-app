import { Bell } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconText } from '@/components/icon';
import { Button, Card, Choice, Eyebrow } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';
import { REMINDERS_SUPPORTED, enableReminders, scheduleReminders } from '@/lib/reminders';

const TIMES = [
  { hour: 7, label: '7 AM' },
  { hour: 12, label: '12 PM' },
  { hour: 18, label: '6 PM' },
  { hour: 20, label: '8 PM' },
];
const DEFAULT_HOUR = 18;
const DENIED = 'Notifications are off for this app. Turn them on in your phone’s Settings, then try again.';

/** Turns reminders on (asking permission first). Returns an error message, or null if it worked. */
function useTurnOn() {
  const { setReminders } = useSession();
  return async (hour: number) => {
    if (!(await enableReminders())) return DENIED;
    setReminders({ on: true, hour });
    return null;
  };
}

/**
 * Keeps the scheduled reminders in sync with the user's progress. Each reminder is written
 * for its day ("It's been 5 days…"), so they're rebuilt whenever a workout is logged.
 */
export function ReminderSync() {
  const { user, profile } = useSession();
  const last = profile.completed.at(-1)?.date ?? '';
  const key = [user?.id, last, profile.reminders?.on, profile.reminders?.hour, profile.answers?.goal, profile.track].join('|');
  useEffect(() => {
    if (!REMINDERS_SUPPORTED) return;
    // Signed out (or account deleted): this clears every reminder.
    void scheduleReminders(user ? profile : { ...profile, reminders: null }).catch(() => {});
    // `key` covers everything the messages depend on, so unrelated edits don't reschedule.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

/** Profile tab: on/off and what time. */
export function ReminderCard() {
  const { profile, setReminders } = useSession();
  const theme = useTheme();
  const turnOn = useTurnOn();
  const [error, setError] = useState<string | null>(null);
  const r = profile.reminders;

  return (
    <Card>
      <Eyebrow icon={Bell}>Daily reminder</Eyebrow>
      {!REMINDERS_SUPPORTED ? (
        <ThemedText type="small" themeColor="textSecondary">
          Reminders are sent by the phone app, not the website. Open Faith for Fitness on your phone and turn them on
          from the bell on Today, or from Profile.
        </ThemedText>
      ) : (
        <>
          <ThemedText type="small" themeColor="textSecondary">
            {r?.on
              ? 'A motivating nudge on days you haven’t trained yet. It changes the longer it’s been.'
              : 'Get a motivating nudge on days you haven’t trained yet.'}
          </ThemedText>
          {r?.on && (
            <View style={styles.times}>
              {TIMES.map((t) => (
                <View key={t.hour} style={styles.time}>
                  <Choice
                    label={t.label}
                    selected={r.hour === t.hour}
                    onPress={() => setReminders({ on: true, hour: t.hour })}
                  />
                </View>
              ))}
            </View>
          )}
          {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
          <Button
            title={r?.on ? 'Turn off reminders' : 'Turn on reminders'}
            variant={r?.on ? 'ghost' : 'secondary'}
            onPress={async () => {
              if (r?.on) return setReminders({ on: false, hour: r.hour });
              setError(await turnOn(r?.hour ?? DEFAULT_HOUR));
            }}
          />
        </>
      )}
    </Card>
  );
}

/** Shown once, right after a workout, when motivation is highest. */
export function ReminderPrompt() {
  const { profile, setReminders } = useSession();
  const theme = useTheme();
  const turnOn = useTurnOn();
  const [error, setError] = useState<string | null>(null);
  // Remembered from when the screen opened, so the "set" message can show after they tap.
  const [decidedBefore] = useState(profile.reminders !== null);

  if (!REMINDERS_SUPPORTED || decidedBefore) return null;
  if (profile.reminders?.on) {
    return (
      <IconText icon={Bell} type="smallBold" color={theme.accent}>
        Reminder set for 6 PM. Change it anytime in Profile.
      </IconText>
    );
  }
  if (profile.reminders) return null;

  return (
    <Card>
      <Eyebrow icon={Bell}>Want a daily nudge?</Eyebrow>
      <ThemedText type="small" themeColor="textSecondary">
        We’ll remind you on days you haven’t trained yet, so you keep showing up.
      </ThemedText>
      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
      <Button title="Remind me at 6 PM" onPress={async () => setError(await turnOn(DEFAULT_HOUR))} />
      <Button title="No thanks" variant="ghost" onPress={() => setReminders({ on: false, hour: DEFAULT_HOUR })} />
    </Card>
  );
}

const styles = StyleSheet.create({
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  time: { flexGrow: 1, minWidth: 70 },
});
