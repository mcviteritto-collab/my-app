import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type TextStyle } from 'react-native';

import { ThemedText, type ThemedTextProps } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type { LucideIcon };

/** Every icon in the app uses one of these two sizes and the same stroke, so they all match. */
export const IconSize = { inline: 16, large: 22 } as const;
export const ICON_STROKE = 2;

/** A Lucide icon at the app's standard size and stroke. Defaults to the main text color. */
export function Icon({
  icon: Glyph,
  color,
  size = 'inline',
}: {
  icon: LucideIcon;
  color?: string;
  size?: keyof typeof IconSize;
}) {
  const theme = useTheme();
  return <Glyph size={IconSize[size]} strokeWidth={ICON_STROKE} color={color ?? theme.text} />;
}

/**
 * An icon followed by text, both in the same color. `multiline` lines the icon up with the
 * first line of a longer paragraph instead of centering it.
 */
export function IconText({
  icon,
  color,
  size = 'inline',
  multiline = false,
  style,
  children,
  ...textProps
}: Omit<ThemedTextProps, 'style'> & {
  icon: LucideIcon;
  color?: string;
  size?: keyof typeof IconSize;
  multiline?: boolean;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
}) {
  const theme = useTheme();
  const tint = color ?? theme[textProps.themeColor ?? 'text'];
  const lineHeight = StyleSheet.flatten(style)?.lineHeight ?? 20;
  return (
    <View style={[styles.row, multiline && styles.top]}>
      <View style={multiline && { marginTop: Math.max(0, (lineHeight - IconSize[size]) / 2) }}>
        <Icon icon={icon} color={tint} size={size} />
      </View>
      <ThemedText {...textProps} style={[{ color: tint }, style, multiline && styles.flex]}>
        {children}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two - 2 },
  top: { alignItems: 'flex-start' },
  flex: { flex: 1 },
});
