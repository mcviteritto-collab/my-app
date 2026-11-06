import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import type { PlanId } from '@/data/types';

/**
 * Real subscriptions through Apple (and later Google), handled by RevenueCat.
 *
 * Setup (RevenueCat dashboard):
 *  - Entitlement id `plus`, attached to both subscription products.
 *  - A "current" offering with a Monthly and an Annual package.
 *  - The public Apple SDK key (starts with `appl_`) goes in EXPO_PUBLIC_REVENUECAT_IOS_KEY.
 *
 * Without a key (the website, Expo Go, local testing) the app stays in test mode:
 * choosing a plan just switches it, with no payment.
 */
export const PLUS_ENTITLEMENT = 'plus';

const API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

/** True when payments are real (phone app with a RevenueCat key). */
export const STORE_BILLING = Platform.OS !== 'web' && !!API_KEY;

let configured = false;

export function setupPurchases() {
  if (!STORE_BILLING || configured || !API_KEY) return;
  Purchases.configure({ apiKey: API_KEY });
  configured = true;
}

/** Which plan the store says this person has paid for. */
export function planFromCustomerInfo(info: CustomerInfo): PlanId {
  const plus = info.entitlements.active[PLUS_ENTITLEMENT];
  if (!plus) return 'free';
  return /year|annual/i.test(plus.productIdentifier) ? 'yearly' : 'monthly';
}

/** The Monthly and Yearly packages from the store, with real localized prices. */
export async function storePackages(): Promise<Partial<Record<PlanId, PurchasesPackage>>> {
  const offerings = await Purchases.getOfferings();
  const packages = offerings.current?.availablePackages ?? [];
  return {
    monthly: packages.find((p) => p.packageType === Purchases.PACKAGE_TYPE.MONTHLY),
    yearly: packages.find((p) => p.packageType === Purchases.PACKAGE_TYPE.ANNUAL),
  };
}

/** Opens Apple's payment sheet. Returns the new plan, or null if the person canceled. */
export async function buyPlan(pkg: PurchasesPackage): Promise<PlanId | null> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return planFromCustomerInfo(customerInfo);
  } catch (e) {
    if ((e as { code?: string }).code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return null;
    throw e;
  }
}

/** "Restore purchases": finds subscriptions already bought with this Apple ID. */
export async function restorePlan(): Promise<PlanId> {
  return planFromCustomerInfo(await Purchases.restorePurchases());
}

/** Canceling or switching plans happens in Apple's subscription settings. */
export function manageSubscriptions() {
  return Purchases.showManageSubscriptions();
}
