import { useEffect } from 'react';

import { useSession } from '@/context/session';
import { STORE_BILLING, watchPurchases } from '@/lib/purchases';

/**
 * With real payments on, Apple decides who has Plus: this keeps the profile's plan
 * matching what the person actually pays for (new purchase, renewal, cancel, refund).
 */
export function PurchaseSync() {
  const { user, choosePlan } = useSession();

  useEffect(() => {
    if (!STORE_BILLING || !user) return;
    return watchPurchases(choosePlan);
    // Re-run only when the signed-in account changes; choosePlan is recreated every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return null;
}
