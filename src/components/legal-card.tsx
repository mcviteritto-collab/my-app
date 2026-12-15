import { router } from 'expo-router';
import { ChevronRight, FileText, Mail, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, Eyebrow } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { PressedOpacity, Spacing } from '@/constants/theme';
import legal from '@/data/legal.json';
import { useTheme } from '@/hooks/use-theme';

/** Profile tab: Privacy Policy, Terms and a way to reach us, always one tap away (Apple expects this). */
export function LegalCard() {
  const email = legal.supportEmail;
  return (
    <Card>
      <Eyebrow>Legal & support</Eyebrow>
      <Row icon={ShieldCheck} label="Privacy Policy" onPress={() => router.push('/privacy')} />
      <Row icon={FileText} label="Terms of Service" onPress={() => router.push('/terms')} />
      <Row
        icon={Mail}
        label="Contact support"
        detail={email || 'Coming soon'}
        onPress={email ? () => void Linking.openURL(`mailto:${email}?subject=Faith%20for%20Fitness`) : undefined}
      />
    </Card>
  );
}

function Row({
  icon,
  label,
  detail,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  detail?: string;
  /** Leave out to show the row as not available yet. */
  onPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderColor: theme.glassBorder },
        pressed && styles.pressed,
        !onPress && styles.off,
      ]}>
      <Icon icon={icon} color={theme.textSecondary} />
      <View style={styles.text}>
        <ThemedText type="smallBold">{label}</ThemedText>
        {detail ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      {onPress && <Icon icon={ChevronRight} color={theme.textSecondary} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 48,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
  },
  text: { flex: 1 },
  pressed: { opacity: PressedOpacity },
  off: { opacity: 0.6 },
});
