import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

/**
 * Whether the startup splash has fully gone: the native splash hidden and the animated overlay
 * finished. Screens wait for this before telling Expo Observe the app is interactive, so time to
 * interactive covers everything the user sits through at launch. The web build has no splash.
 */
let splashDone = Platform.OS === 'web';
const listeners = new Set<() => void>();

export function markSplashDone() {
  if (splashDone) return;
  splashDone = true;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSplashDone() {
  return useSyncExternalStore(subscribe, () => splashDone);
}
