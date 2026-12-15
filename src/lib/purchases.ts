import { AppState, Linking, Platform } from 'react-native';

import type { PlanId } from '@/data/types';
import { isExpoGo } from '@/lib/health-env';
import { reportHandledError } from '@/lib/report-error';

/**
 * Real subscriptions straight through Apple's App Store (StoreKit 2, via expo-iap). No outside
 * service: Apple takes the payment and StoreKit checks each purchase's signature on the phone.
 *
 * Setup (App Store Connect → the app → Subscriptions): one group with these two product IDs.
 * Without store billing (the website, Expo Go, Android until Google Play is set up) the
 * Plans screen uses test mode in development or says purchases are unavailable in a store build.
 */
export const PRODUCT_IDS = {
  monthly: 'com.faithforfitness.plus.monthly',
  yearly: 'com.faithforfitness.plus.yearly',
} as const;
const SKUS: string[] = Object.values(PRODUCT_IDS);

export type PaidPlan = keyof typeof PRODUCT_IDS;

/** True when payments are real (the iPhone app's own build). */
export const STORE_BILLING = Platform.OS === 'ios' && !isExpoGo;

/**
 * What the Plans screen shows for each paid plan: Apple's price in the person's own currency.
 * `price`/`currency` are the raw numbers behind it, for working out the yearly plan's monthly cost.
 */
export type StoreProduct = { id: string; displayPrice: string; price?: number; currency?: string };

type Iap = typeof import('expo-iap');
let iap: Iap | null = null;

// Loaded on first use, never at startup, so the website and Expo Go never touch the native module.
function store(): Iap {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy on purpose (see above)
  iap ??= require('expo-iap') as Iap;
  return iap;
}

let connection: Promise<boolean> | null = null;

/** Connects to the App Store once; a failed attempt is retried on the next call. */
function connect() {
  connection ??= store()
    .initConnection()
    .catch((e: unknown) => {
      connection = null;
      throw e;
    });
  return connection;
}

const planFor = (productId: string): PaidPlan | null =>
  productId === PRODUCT_IDS.yearly ? 'yearly' : productId === PRODUCT_IDS.monthly ? 'monthly' : null;

/** Which plan Apple says this person pays for right now. Throws if the store can't be reached. */
async function currentPlan(): Promise<PlanId> {
  await connect();
  const active = (await store().getActiveSubscriptions(SKUS)).filter((s) => s.isActive).map((s) => s.productId);
  if (active.includes(PRODUCT_IDS.yearly)) return 'yearly';
  if (active.includes(PRODUCT_IDS.monthly)) return 'monthly';
  return 'free';
}

/**
 * Keeps the plan in step with Apple: checks when the app opens or comes back to the front,
 * and grants a plan the moment a purchase (or renewal) arrives. Returns a stop function.
 */
export function watchPurchases(onPlan: (plan: PlanId) => void) {
  let stopped = false;
  // Offline or store trouble: keep the plan we have rather than dropping anyone to Free.
  const refresh = () =>
    void currentPlan()
      .then((plan) => !stopped && onPlan(plan))
      .catch(reportHandledError);

  // Every purchase is finished here and only here, so Apple doesn't replay it on each launch.
  const purchases = store().purchaseUpdatedListener((purchase) => {
    const plan = planFor(purchase.productId);
    if (!plan || purchase.purchaseState !== 'purchased') return;
    if (!stopped) onPlan(plan);
    void store()
      .finishTransaction({ purchase, isConsumable: false })
      .catch(reportHandledError);
  });
  const foreground = AppState.addEventListener('change', (state) => state === 'active' && refresh());
  refresh();

  return () => {
    stopped = true;
    purchases.remove();
    foreground.remove();
  };
}

/** The Monthly and Yearly subscriptions from the App Store, with real localized prices. */
export async function storeProducts(): Promise<Partial<Record<PaidPlan, StoreProduct>>> {
  await connect();
  const products = (await store().fetchProducts({ skus: SKUS, type: 'subs' })) ?? [];
  const out: Partial<Record<PaidPlan, StoreProduct>> = {};
  for (const p of products) {
    const plan = planFor(p.id);
    if (plan) out[plan] = { id: p.id, displayPrice: p.displayPrice, price: p.price ?? undefined, currency: p.currency };
  }
  return out;
}

export type PurchaseResult = 'purchased' | 'cancelled' | 'pending';

/**
 * Opens Apple's payment sheet. Granting the plan and finishing the purchase happen in
 * `watchPurchases`; this only reports how the sheet ended so the screen can respond.
 */
export function buyPlan(plan: PaidPlan): Promise<PurchaseResult> {
  const sku = PRODUCT_IDS[plan];
  const { purchaseUpdatedListener, purchaseErrorListener, isUserCancelledError, requestPurchase } = store();
  return new Promise((resolve, reject) => {
    const stop = () => {
      success.remove();
      failure.remove();
    };
    const success = purchaseUpdatedListener((purchase) => {
      if (purchase.productId !== sku) return;
      stop();
      // "Ask to Buy" and similar: Apple approves it later, and watchPurchases grants it then.
      resolve(purchase.purchaseState === 'purchased' ? 'purchased' : 'pending');
    });
    const failure = purchaseErrorListener((error) => {
      stop();
      if (isUserCancelledError(error)) resolve('cancelled');
      else reject(error);
    });
    connect()
      .then(() => requestPurchase({ request: { apple: { sku } }, type: 'subs' }))
      .catch((e: unknown) => {
        stop();
        reject(e);
      });
  });
}

/** "Restore purchases": syncs with Apple, then reads what this Apple ID pays for. */
export async function restorePlan(): Promise<PlanId> {
  await connect();
  await store().restorePurchases();
  return currentPlan();
}

/** Canceling or switching plans happens in Apple's subscription settings. */
export async function manageSubscriptions() {
  try {
    await connect();
    await store().deepLinkToSubscriptions();
  } catch (error) {
    reportHandledError(error);
    await Linking.openURL('https://apps.apple.com/account/subscriptions');
  }
}
