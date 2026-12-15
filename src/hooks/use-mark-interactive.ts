import { useObserve } from 'expo-observe';
import { useEffect } from 'react';

import { useSplashDone } from '@/lib/startup';

/**
 * Tells Expo Observe this screen is interactive once the launch splash has finished.
 * Use it on every screen the app can open on (welcome, onboarding, Today, invite links), because
 * only the first call in a session records app-wide time to interactive. With the Expo Router
 * integration on, each screen's call also records that route's interactive time.
 */
export function useMarkInteractive(ready = true) {
  const { markInteractive } = useObserve();
  const splashDone = useSplashDone();

  useEffect(() => {
    if (ready && splashDone) markInteractive();
  }, [ready, splashDone, markInteractive]);
}
