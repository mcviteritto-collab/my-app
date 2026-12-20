import { EXPO_GO_REASON, dayRange, isExpoGo, startOfToday } from '@/lib/health-env';

import type { DayActivity, HealthWorkout } from './health';
import { reportHandledError } from '@/lib/report-error';

export type { DayActivity, HealthWorkout } from './health';

type HealthKit = typeof import('@kingstinct/react-native-healthkit');

export const HEALTH_NAME: string | null = isExpoGo ? null : 'Apple Health';

export function healthUnavailableReason() {
  return isExpoGo ? EXPO_GO_REASON : 'Apple Health isn’t available on this device.';
}

// Loaded on first use, never at startup, so Expo Go never touches the native module.
function kit(): HealthKit | null {
  if (isExpoGo) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy on purpose (see above)
    const hk: HealthKit = require('@kingstinct/react-native-healthkit');
    return hk.isHealthDataAvailable() ? hk : null;
  } catch {
    return null;
  }
}

export async function connectHealth() {
  const hk = kit();
  if (!hk) return false;
  try {
    return await hk.requestAuthorization({
      toRead: ['HKQuantityTypeIdentifierStepCount', 'HKQuantityTypeIdentifierDistanceWalkingRunning'],
      toShare: ['HKWorkoutTypeIdentifier'],
    });
  } catch (error) {
    reportHandledError(error);
    return false;
  }
}

export async function todaySteps() {
  const hk = kit();
  if (!hk) return null;
  try {
    const stats = await hk.queryStatisticsForQuantity('HKQuantityTypeIdentifierStepCount', ['cumulativeSum'], {
      filter: { date: { startDate: startOfToday(), endDate: new Date() } },
      unit: 'count',
    });
    return Math.round(stats.sumQuantity?.quantity ?? 0);
  } catch (error) {
    reportHandledError(error);
    return null;
  }
}

export async function dayActivity(daysAgo: 0 | 1): Promise<DayActivity | null> {
  const hk = kit();
  if (!hk) return null;
  const { start, end } = dayRange(daysAgo);
  const filter = { date: { startDate: start, endDate: end } };
  try {
    const steps = await hk.queryStatisticsForQuantity('HKQuantityTypeIdentifierStepCount', ['cumulativeSum'], {
      filter,
      unit: 'count',
    });
    // Distance is a separate permission; if it isn't allowed, steps still show.
    let meters: number | null = null;
    try {
      const dist = await hk.queryStatisticsForQuantity(
        'HKQuantityTypeIdentifierDistanceWalkingRunning',
        ['cumulativeSum'],
        { filter, unit: 'm' }
      );
      meters = dist.sumQuantity?.quantity ?? null;
    } catch {
      meters = null;
    }
    return { steps: Math.round(steps.sumQuantity?.quantity ?? 0), meters };
  } catch (error) {
    reportHandledError(error);
    return null;
  }
}

export async function saveWorkoutToHealth(w: HealthWorkout) {
  const hk = kit();
  if (!hk) return;
  const type = {
    strength: hk.WorkoutActivityType.traditionalStrengthTraining,
    hiit: hk.WorkoutActivityType.highIntensityIntervalTraining,
    other: hk.WorkoutActivityType.functionalStrengthTraining,
  }[w.kind];
  try {
    await hk.saveWorkoutSample(type, [], w.start, w.end, undefined, { HKMetadataKeyWorkoutBrandName: 'Faith for Fitness' });
  } catch (error) {
    // Never let a Health error block logging the workout in the app.
    reportHandledError(error);
  }
}
