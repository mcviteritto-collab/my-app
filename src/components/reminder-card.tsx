import { Bell, Check, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { AppState, Linking, Pressable, StyleSheet, View } from 'react-native';

import { Icon, IconText } from '@/components/icon';
import { Button, Card, Eyebrow, Segments } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { ControlRadius, PressedOpacity, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';
import {
  REMINDERS_SUPPORTED,
  enableReminders,
  onRemindersChanged,
  remindersAllowed,
  scheduleReminders,
  scheduledReminders,
  sendTestReminder,
} from '@/lib/reminders';
import { reportHandledError } from '@/lib/report-error';

/** Quick picks; any other time can be set with the arrows. */
const PRESETS = [
  { hour: 7, minute: 0 },
  { hour: 12, minute: 0 },
  { hour: 18, minute: 0 },
  { hour: 20, minute: 0 },
];
const DEFAULT_HOUR = 18;
const MINUTE_STEP = 5;
const DENIED = 'Notifications are off for this app. Turn them on in your phone’s Settings, then try again.';

/** "7:05 AM". */
export function formatTime(hour: number, minute = 0) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** "today at 7:00 AM", "tomorrow at 7:00 AM" or "Monday at 7:00 AM". */
function whenLabel(at: Date, now = new Date()) {
  const days = Math.round(
    (new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime() -
      new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) /
      86_400_000
  );
  const day = days === 0 ? 'today' : days === 1 ? 'tomorrow' : at.toLocaleDateString(undefined, { weekday: 'long' });
  return `${day} at ${formatTime(at.getHours(), at.getMinutes())}`;
}

/** Turns reminders on (asking permission first). Returns an error message, or null if it worked. */
function useTurnOn() {
  const { setReminders } = useSession();
  return async (hour: number, minute = 0) => {
    if (!(await enableReminders())) return DENIED;
    setReminders({ on: true, hour, minute });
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
  const r = profile.reminders;
  const key = [user?.id, last, r?.on, r?.hour, r?.minute, profile.answers?.goal, profile.track].join('|');
  useEffect(() => {
    if (!REMINDERS_SUPPORTED) return;
    // Signed out (or account deleted): this clears every reminder.
    void scheduleReminders(user ? profile : { ...profile, reminders: null }).catch(reportHandledError);
    // `key` covers everything the messages depend on, so unrelated edits don't reschedule.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

/**
 * What the phone really has scheduled, read back from the system after every change and
 * whenever the app comes back to the front (in case notifications were turned off in Settings).
 */
function useReminderStatus() {
  const [status, setStatus] = useState<{ next: Date | null; allowed: boolean } | null>(null);
  useEffect(() => {
    if (!REMINDERS_SUPPORTED) return;
    let live = true;
    const read = () =>
      void Promise.all([scheduledReminders(), remindersAllowed()])
        .then(([dates, allowed]) => {
          const now = new Date();
          if (live) setStatus({ next: dates.find((d) => d > now) ?? null, allowed });
        })
        .catch(reportHandledError);
    read();
    const stop = onRemindersChanged(read);
    const app = AppState.addEventListener('change', (s) => s === 'active' && read());
    return () => {
      live = false;
      stop();
      app.remove();
    };
  }, []);
  return status;
}

/** Hour and minute arrows plus AM/PM, so any time of day can be picked. */
function TimePicker({ hour, minute, onChange }: { hour: number; minute: number; onChange: (h: number, m: number) => void }) {
  const theme = useTheme();
  const pm = hour >= 12;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const stepHour = (d: number) => onChange((hour + d + 24) % 24, minute);
  const stepMinute = (d: number) => {
    const total = (hour * 60 + minute + d * MINUTE_STEP + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  const arrow = (icon: typeof ChevronUp, label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, { backgroundColor: theme.backgroundSelected }, pressed && styles.pressed]}>
      <Icon icon={icon} />
    </Pressable>
  );

  return (
    <View style={styles.picker}>
      <View style={styles.clock}>
        <View style={styles.column}>
          {arrow(ChevronUp, 'Later hour', () => stepHour(1))}
          <ThemedText style={styles.digits}>{h12}</ThemedText>
          {arrow(ChevronDown, 'Earlier hour', () => stepHour(-1))}
        </View>
        <ThemedText style={styles.digits}>:</ThemedText>
        <View style={styles.column}>
          {arrow(ChevronUp, `${MINUTE_STEP} minutes later`, () => stepMinute(1))}
          <ThemedText style={styles.digits}>{String(minute).padStart(2, '0')}</ThemedText>
          {arrow(ChevronDown, `${MINUTE_STEP} minutes earlier`, () => stepMinute(-1))}
        </View>
      </View>
      <Segments
        options={[
          { id: 'AM', label: 'AM' },
          { id: 'PM', label: 'PM' },
        ]}
        value={pm ? 'PM' : 'AM'}
        onChange={(v) => v !== (pm ? 'PM' : 'AM') && onChange((hour + 12) % 24, minute)}
      />
      <View style={styles.presets}>
        {PRESETS.map((p) => {
          const selected = p.hour === hour && p.minute === minute;
          return (
            <Pressable
              key={p.hour}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(p.hour, p.minute)}
              style={[
                styles.preset,
                {
                  backgroundColor: selected ? theme.accentSoft : theme.backgroundElement,
                  borderColor: selected ? theme.accent : theme.border,
                },
              ]}>
              <ThemedText type="smallBold">{formatTime(p.hour, p.minute).replace(':00', '')}</ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Profile tab and the bell on Today: on/off, what time, and proof that it's really set. */
export function ReminderCard() {
  const { profile, setReminders } = useSession();
  const theme = useTheme();
  const turnOn = useTurnOn();
  const status = useReminderStatus();
  const [error, setError] = useState<string | null>(null);
  const [test, setTest] = useState<string | null>(null);
  const r = profile.reminders;
  const minute = r?.minute ?? 0;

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
              : 'Get a motivating nudge on days you haven’t trained yet, at any time you choose.'}
          </ThemedText>
          {r?.on && (
            <TimePicker hour={r.hour} minute={minute} onChange={(hour, m) => setReminders({ on: true, hour, minute: m })} />
          )}
          {r?.on && status && !status.allowed && (
            <>
              <ThemedText style={{ color: theme.danger }}>{DENIED}</ThemedText>
              <Button title="Open Settings" variant="secondary" onPress={() => void Linking.openSettings()} />
            </>
          )}
          {r?.on && status?.allowed && (
            <IconText icon={Check} type="smallBold" color={status.next ? theme.accent : theme.danger} multiline>
              {status.next
                ? `Reminder set. Next one: ${whenLabel(status.next)}.`
                : 'No reminder is scheduled yet. Turn reminders off and on again to fix it.'}
            </IconText>
          )}
          {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
          {r?.on && (
            <Button
              title="Send a test reminder"
              variant="secondary"
              onPress={async () =>
                setTest(
                  (await sendTestReminder())
                    ? 'A test reminder arrives in about 5 seconds. Lock your phone to see it like a real one.'
                    : DENIED
                )
              }
            />
          )}
          {test && (
            <ThemedText type="small" themeColor="textSecondary">
              {test}
            </ThemedText>
          )}
          <Button
            title={r?.on ? 'Turn off reminders' : 'Turn on reminders'}
            variant={r?.on ? 'ghost' : 'primary'}
            onPress={async () => {
              setTest(null);
              if (r?.on) return setReminders({ on: false, hour: r.hour, minute });
              setError(await turnOn(r?.hour ?? DEFAULT_HOUR, minute));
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
        Reminder set for 6 PM. Pick any other time from the bell on Today.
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
  picker: { gap: Spacing.three },
  clock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  column: { alignItems: 'center', gap: Spacing.one },
  digits: { fontSize: 44, lineHeight: 52, fontWeight: 800, fontVariant: ['tabular-nums'], minWidth: 64, textAlign: 'center' },
  arrow: { width: 48, height: 36, borderRadius: ControlRadius, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: PressedOpacity },
  presets: { flexDirection: 'row', gap: Spacing.two },
  preset: { flex: 1, minHeight: 40, borderRadius: ControlRadius, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
