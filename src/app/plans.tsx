import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { PLANS } from '@/data/plans';
import type { PlanId } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import {
  buyPlan,
  manageSubscriptions,
  type PaidPlan,
  restorePlan,
  STORE_BILLING,
  type StoreProduct,
  storeProducts,
} from '@/lib/purchases';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { reportHandledError } from '@/lib/report-error';

/**
 * Free plan switching is only for testing (website, Expo Go, dev builds). A store build without
 * App Store billing (Android until Google Play is set up) must never hand out Plus without payment.
 */
const TEST_MODE = !STORE_BILLING && (__DEV__ || Platform.OS === 'web');
const UNAVAILABLE = 'Purchases are unavailable right now. Please try again later.';

/**
 * "Works out to $4.17/month — save 30%" from Apple's own prices for this person's storefront.
 * Left out when the prices aren't loaded or can't be compared, rather than showing a wrong number.
 */
function yearlyNote(products: Partial<Record<PaidPlan, StoreProduct>> | null): string | undefined {
  const month = products?.monthly;
  const year = products?.yearly;
  if (!month?.price || !year?.price || !year.currency || month.currency !== year.currency) return undefined;
  const save = Math.floor((1 - year.price / (month.price * 12)) * 100); // round down: never overstate it
  try {
    const perMonth = new Intl.NumberFormat(undefined, { style: 'currency', currency: year.currency }).format(year.price / 12);
    return save > 0 ? `Works out to ${perMonth}/month — save ${save}%` : `Works out to ${perMonth}/month`;
  } catch {
    return undefined;
  }
}

export default function Plans() {
  useMarkInteractive();
  const { profile, choosePlan } = useSession();
  const theme = useTheme();
  // Start on the user's current plan — we never pre-select a paid option for them.
  const [selected, setSelected] = useState<PlanId>(profile.plan);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState<Partial<Record<PaidPlan, StoreProduct>> | null>(null);
  const chosen = PLANS.find((p) => p.id === selected)!;
  // Going from a paid plan back to Free is a cancel, which Apple handles in its own settings.
  const downgrading = STORE_BILLING && selected === 'free' && profile.plan !== 'free';
  const priceOf = (id: PlanId) => (id === 'free' ? undefined : products?.[id]?.displayPrice);
  // With real App Store prices the yearly note is worked out from them, so it's right in every currency.
  const noteOf = (id: PlanId, note?: string) => (STORE_BILLING && id === 'yearly' ? yearlyNote(products) : note);

  useEffect(() => {
    if (!STORE_BILLING) return;
    storeProducts()
      .then(setProducts)
      .catch((error: unknown) => {
        reportHandledError(error);
        setProducts({});
        setMessage('Couldn’t reach the App Store. Check your connection and try again.');
      });
  }, []);

  const confirm = async () => {
    setMessage(null);
    if (!STORE_BILLING) {
      if (selected === profile.plan) return router.back();
      if (!TEST_MODE) return setMessage(UNAVAILABLE);
      // Test mode (website, Expo Go): switch plans with no payment.
      choosePlan(selected);
      return router.back();
    }
    if (selected === profile.plan) return router.back();
    if (selected === 'free') return void manageSubscriptions().catch(() => {});
    if (!products) return setMessage('Prices are still loading from the App Store. Try again in a moment.');
    if (!products[selected]) return setMessage(UNAVAILABLE);
    setBusy(true);
    try {
      const result = await buyPlan(selected);
      if (result === 'purchased') {
        // PurchaseSync has already switched the plan; this just makes sure the screen agrees.
        choosePlan(selected);
        router.back();
      } else if (result === 'pending') {
        setMessage('Your purchase is waiting for approval. Plus turns on as soon as it’s approved.');
      }
    } catch (error) {
      reportHandledError(error);
      setMessage('The purchase didn’t go through. You haven’t been charged. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (!STORE_BILLING) {
      return setMessage(TEST_MODE ? 'Purchases aren’t connected yet, so there’s nothing to restore.' : UNAVAILABLE);
    }
    setBusy(true);
    try {
      const plan = await restorePlan();
      choosePlan(plan);
      setMessage(plan === 'free' ? 'No subscription found for this Apple ID.' : 'Welcome back! Your Plus plan is restored.');
    } catch (error) {
      reportHandledError(error);
      setMessage('Couldn’t restore right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText themeColor="textSecondary">
        Simple, honest pricing. Start free and upgrade only if it’s helping you.
      </ThemedText>

      {PLANS.map((p) => {
        const isCurrent = profile.plan === p.id;
        const isSelected = p.id === selected;
        const isYearly = p.id === 'yearly';
        return (
          <Card
            key={p.id}
            // Yearly always keeps the lime outline; it's the plan we highlight.
            style={[styles.plan, { borderColor: isYearly ? theme.accent : theme.border }]}>
            <View style={styles.row}>
              <ThemedText type="cardTitle">
                {isSelected && !isCurrent ? '✓ ' : ''}
                {p.name}
              </ThemedText>
              {isCurrent ? (
                <ThemedText type="label" themeColor="textSecondary">
                  Current plan
                </ThemedText>
              ) : (
                isYearly && <Badge>Best Value</Badge>
              )}
            </View>
            <ThemedText style={styles.price}>
              {/* The App Store's own price string when available (local currency), else ours. */}
              {priceOf(p.id) ?? p.price}{' '}
              <ThemedText type="small" themeColor="textSecondary">
                {p.period}
              </ThemedText>
            </ThemedText>
            {noteOf(p.id, p.note) && <ThemedText type="small">{noteOf(p.id, p.note)}</ThemedText>}
            <View style={styles.features}>
              {p.features.map((f) => (
                <View key={f} style={styles.feature}>
                  <ThemedText type="small" style={{ color: theme.accent }}>
                    ✓
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
                    {f}
                  </ThemedText>
                </View>
              ))}
            </View>
            {/* Card buttons only select. The one bright button at the bottom confirms. */}
            {isCurrent ? (
              <Button title="Current plan" variant="outline" onPress={() => setSelected(p.id)} />
            ) : (
              <Button
                title={isSelected ? 'Selected' : `Choose ${p.name}`}
                variant="secondary"
                onPress={() => setSelected(p.id)}
              />
            )}
          </Card>
        );
      })}

      <Button
        title={
          busy
            ? 'One moment…'
            : selected === profile.plan
              ? 'Keep my current plan'
              : downgrading
                ? 'Manage my subscription'
                : `Continue with ${chosen.name}`
        }
        disabled={busy}
        onPress={() => void confirm()}
      />
      {downgrading && (
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          To switch to Free, cancel in your Apple subscription settings. You keep Plus until the period ends.
        </ThemedText>
      )}
      {message && (
        <ThemedText type="small" style={[styles.center, { color: theme.accentAlt }]}>
          {message}
        </ThemedText>
      )}

      <View style={styles.finePrint}>
        {TEST_MODE && (
          <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
            Test mode: no payment is taken yet.
          </ThemedText>
        )}
        <ThemedText themeColor="textSecondary" style={[styles.small, styles.center]}>
          {Platform.OS === 'ios' ? 'Payment is charged to your Apple ID account at confirmation of purchase. ' : ''}
          Subscriptions renew automatically unless canceled at least 24 hours before the end of the current period.
          Manage or cancel anytime in your account settings.
        </ThemedText>
        <View style={styles.links}>
          <Pressable accessibilityRole="button" onPress={() => void restore()} disabled={busy} hitSlop={8}>
            <ThemedText style={[styles.small, styles.link, { color: theme.accent }]}>Restore purchases</ThemedText>
          </Pressable>
          <Link href="/terms" style={[styles.small, styles.link, { color: theme.accent }]}>
            Terms of Service
          </Link>
          <Link href="/privacy" style={[styles.small, styles.link, { color: theme.accent }]}>
            Privacy Policy
          </Link>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  plan: { borderWidth: 1.5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  price: Type.statSmall,
  features: { gap: Spacing.one },
  feature: { flexDirection: 'row', gap: Spacing.two },
  finePrint: { gap: Spacing.two, marginTop: Spacing.two },
  center: { textAlign: 'center' },
  small: Type.fine,
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: Spacing.three, rowGap: Spacing.one },
  link: { fontWeight: 700, textDecorationLine: 'underline' },
});
