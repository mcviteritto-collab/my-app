import { Observe } from 'expo-observe';

/**
 * Sends an error the app recovered from to Expo Observe, so failures that never crash the app
 * (a sync that didn't go up, a store that couldn't be reached) still show on the Errors page.
 * Everything reported leaves the device: never put names, emails or other personal data in it.
 */
export function reportHandledError(error: unknown) {
  Observe.reportError(error instanceof Error ? error : new Error(String(error)));
}
