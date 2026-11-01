import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { PLANS } from '@/data/plans';
import type { PlanId } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';

export default function Plans() {
  const { profile, choosePlan } = useSession();
  const theme = useTheme();
  // Start on the user's current plan — we never pre-select a paid option for them.
  const [selected, setSelected] = useState<PlanId>(profile.plan);
  const [restoreNote, setRestoreNote] = useState(false);
  const chosen = PLANS.find((p) => p.id === selected)!;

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
              <ThemedText type="smallBold" style={styles.name}>
                {isSelected && !isCurrent ? '✓ ' : ''}
                {p.name}
              </ThemedText>
              {isCurrent ? (
                <ThemedText type="smallBold" themeColor="textSecondary" style={styles.currentLabel}>
                  Current plan
                </ThemedText>
              ) : (
                isYearly && <Badge>Best Value</Badge>
              )}
            </View>
            <ThemedText style={styles.price}>
              {p.price}{' '}
              <ThemedText type="small" themeColor="textSecondary">
                {p.period}
              </ThemedText>
            </ThemedText>
            {p.note && <ThemedText type="small">{p.note}</ThemedText>}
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
        title={selected === profile.plan ? 'Keep my current plan' : `Continue with ${chosen.name}`}
        onPress={() => {
          choosePlan(selected);
          router.back();
        }}
      />

      {/* TODO: connect real billing (RevenueCat or expo-iap) — needs a development build + App Store/Play accounts. */}
      <View style={styles.finePrint}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          Test mode: no payment is taken yet.
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={[styles.small, styles.center]}>
          Subscriptions renew automatically unless canceled at least 24 hours before the end of the current period.
          Manage or cancel anytime in your account settings.
        </ThemedText>
        <View style={styles.links}>
          {/* Placeholder until real billing is connected; then this calls the store's restore. */}
          <Pressable accessibilityRole="button" onPress={() => setRestoreNote(true)} hitSlop={8}>
            <ThemedText style={[styles.small, styles.link, { color: theme.accent }]}>Restore purchases</ThemedText>
          </Pressable>
          <Link href="/terms" style={[styles.small, styles.link, { color: theme.accent }]}>
            Terms of Service
          </Link>
          <Link href="/privacy" style={[styles.small, styles.link, { color: theme.accent }]}>
            Privacy Policy
          </Link>
        </View>
        {restoreNote && (
          <ThemedText themeColor="textSecondary" style={[styles.small, styles.center]}>
            Purchases aren’t connected yet, so there’s nothing to restore.
          </ThemedText>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  plan: { borderWidth: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  name: { fontSize: 18 },
  currentLabel: { fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase' },
  price: { fontSize: 28, lineHeight: 36, fontWeight: 700 },
  features: { gap: Spacing.one },
  feature: { flexDirection: 'row', gap: Spacing.two },
  finePrint: { gap: Spacing.two, marginTop: Spacing.two },
  center: { textAlign: 'center' },
  small: { fontSize: 12, lineHeight: 17 },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: Spacing.three, rowGap: Spacing.one },
  link: { fontWeight: 700, textDecorationLine: 'underline' },
});
