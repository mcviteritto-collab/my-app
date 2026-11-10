import { useEffect } from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import { useSession } from '@/context/session';
import { planFromCustomerInfo, setupPurchases, STORE_BILLING } from '@/lib/purchases';

/**
 * With real payments on, the store decides who has Plus: this keeps the profile's plan
 * matching what the person actually pays for (new purchase, renewal, cancel, refund).
 */
export function PurchaseSync() {
  const { user, choosePlan } = useSession();

  useEffect(() => {
    if (!STORE_BILLING) return;
    setupPurchases();
    if (!user) {
      void Purchases.logOut().catch(() => {});
      return;
    }
    const sync = (info: CustomerInfo) => choosePlan(planFromCustomerInfo(info));
    // Ties purchases to this account, then reads what it has paid for.
    void Purchases.logIn(user.id)
      .then(({ customerInfo }) => sync(customerInfo))
      .catch(() => {});
    Purchases.addCustomerInfoUpdateListener(sync);
    return () => {
      Purchases.removeCustomerInfoUpdateListener(sync);
    };
    // Re-run only when the signed-in account changes; choosePlan is recreated every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return null;
}
