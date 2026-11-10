import Constants, { ExecutionEnvironment } from 'expo-constants';

/**
 * Expo Go doesn't include the health libraries, so loading them there would crash the app.
 * Health features only switch on in the app's own build (development or store build).
 */
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const EXPO_GO_REASON = 'Watch sync needs the full app build. It’s switched off in Expo Go.';

export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
