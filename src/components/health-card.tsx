import { useEffect, useState } from 'react';

import { Button, Card, Eyebrow } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';
import { HEALTH_NAME, connectHealth, healthUnavailableReason, todaySteps } from '@/lib/health';

/** Today's steps from the phone or watch, once health sync is on. */
export function useTodaySteps(enabled: boolean) {
  const [steps, setSteps] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    todaySteps().then((n) => {
      if (!cancelled) setSteps(n);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return enabled ? steps : null;
}

/** Profile tab: turn watch sync on or off. */
export function HealthCard() {
  const { profile, setHealthConnected } = useSession();
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = async () => {
    setBusy(true);
    setError(null);
    const ok = await connectHealth();
    setBusy(false);
    if (ok) setHealthConnected(true);
    else setError(`Couldn’t connect. Check that ${HEALTH_NAME} allows Faith for Fitness in its settings.`);
  };

  return (
    <Card>
      <Eyebrow>⌚ Watch sync</Eyebrow>
      {!HEALTH_NAME ? (
        <ThemedText type="small" themeColor="textSecondary">
          {healthUnavailableReason()}
        </ThemedText>
      ) : profile.healthConnected ? (
        <>
          <ThemedText type="smallBold" style={{ color: theme.accent }}>
            ✓ Connected to {HEALTH_NAME}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Your steps show on Today, and finished workouts are saved to your watch’s activity.
          </ThemedText>
          <Button title="Turn off watch sync" variant="ghost" onPress={() => setHealthConnected(false)} />
        </>
      ) : (
        <>
          <ThemedText type="small" themeColor="textSecondary">
            Connect {HEALTH_NAME} to see your steps and save workouts to your Apple Watch, Galaxy Watch or Pixel Watch
            activity.
          </ThemedText>
          {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
          <Button title={busy ? 'Connecting…' : `Connect ${HEALTH_NAME}`} onPress={connect} disabled={busy} />
        </>
      )}
    </Card>
  );
}
