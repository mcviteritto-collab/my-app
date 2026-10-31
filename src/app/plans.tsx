import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Screen } from '@/components/kit';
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
  const chosen = PLANS.find((p) => p.id === selected)!;

  return (
    <Screen>
      <ThemedText themeColor="textSecondary">
        Simple, honest pricing. Start free and upgrade only if it’s helping you.
      </ThemedText>

      {PLANS.map((p) => {
        const isSelected = p.id === selected;
        return (
          <Card
            key={p.id}
            style={[styles.plan, { borderColor: isSelected ? theme.accent : 'transparent' }]}>
            <View style={styles.row}>
              <ThemedText type="smallBold" style={styles.name}>
                {p.name}
              </ThemedText>
              {profile.plan === p.id && (
                <ThemedText type="small" themeColor="textSecondary">
                  Current plan
                </ThemedText>
              )}
            </View>
            <ThemedText style={styles.price}>
              {p.price}{' '}
              <ThemedText type="small" themeColor="textSecondary">
                {p.period}
              </ThemedText>
            </ThemedText>
            {p.note && <ThemedText type="small">{p.note}</ThemedText>}
            {p.features.map((f) => (
              <ThemedText key={f} type="small" themeColor="textSecondary">
                ✓ {f}
              </ThemedText>
            ))}
            <Button
              title={isSelected ? 'Selected' : `Choose ${p.name}`}
              variant={isSelected ? 'primary' : 'secondary'}
              onPress={() => setSelected(p.id)}
            />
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
      <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
        Test mode: no payment is taken yet. Paid plans renew automatically and can be canceled anytime in your App
        Store or Google Play settings.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  plan: { borderWidth: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 18 },
  price: { fontSize: 28, lineHeight: 36, fontWeight: 700 },
  note: { textAlign: 'center', marginTop: Spacing.two },
});
