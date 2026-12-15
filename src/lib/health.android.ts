import { EXPO_GO_REASON, isExpoGo, startOfToday } from '@/lib/health-env';

import type { HealthWorkout } from './health';
import { reportHandledError } from '@/lib/report-error';

export type { HealthWorkout } from './health';

type HealthConnect = typeof import('react-native-health-connect');

export const HEALTH_NAME: string | null = isExpoGo ? null : 'Health Connect';

export function healthUnavailableReason() {
  return isExpoGo
    ? EXPO_GO_REASON
    : 'Health Connect isn’t set up on this phone. Install or update it from the Play Store.';
}

// Loaded on first use, never at startup, so Expo Go never touches the native module.
async function client(): Promise<HealthConnect | null> {
  if (isExpoGo) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy on purpose (see above)
    const hc: HealthConnect = require('react-native-health-connect');
    if ((await hc.getSdkStatus()) !== hc.SdkAvailabilityStatus.SDK_AVAILABLE) return null;
    return (await hc.initialize()) ? hc : null;
  } catch {
    return null;
  }
}

export async function connectHealth() {
  const hc = await client();
  if (!hc) return false;
  try {
    const granted = await hc.requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'write', recordType: 'ExerciseSession' },
    ]);
    return granted.length > 0;
  } catch (error) {
    reportHandledError(error);
    return false;
  }
}

export async function todaySteps() {
  const hc = await client();
  if (!hc) return null;
  try {
    const result = await hc.aggregateRecord({
      recordType: 'Steps',
      timeRangeFilter: { operator: 'between', startTime: startOfToday().toISOString(), endTime: new Date().toISOString() },
    });
    return Math.round(result.COUNT_TOTAL ?? 0);
  } catch (error) {
    reportHandledError(error);
    return null;
  }
}

export async function saveWorkoutToHealth(w: HealthWorkout) {
  const hc = await client();
  if (!hc) return;
  const exerciseType = {
    strength: hc.ExerciseType.STRENGTH_TRAINING,
    hiit: hc.ExerciseType.HIGH_INTENSITY_INTERVAL_TRAINING,
    other: hc.ExerciseType.CALISTHENICS,
  }[w.kind];
  try {
    await hc.insertRecords([
      {
        recordType: 'ExerciseSession',
        exerciseType,
        title: w.title,
        startTime: w.start.toISOString(),
        endTime: w.end.toISOString(),
      },
    ]);
  } catch (error) {
    // Never let a Health error block logging the workout in the app.
    reportHandledError(error);
  }
}
