import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  /** Type-scale styles first; the rest are older names kept so existing screens don't change. */
  type?:
    | 'screenTitle'
    | 'cardTitle'
    | 'label'
    | 'body'
    | 'caption'
    | 'statSmall'
    | 'rowTitle'
    | 'fine'
    | 'default'
    | 'title'
    | 'small'
    | 'smallBold'
    | 'subtitle'
    | 'link'
    | 'linkPrimary'
    | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  screenTitle: Type.screenTitle,
  cardTitle: Type.cardTitle,
  label: Type.label,
  body: Type.body,
  caption: Type.caption,
  statSmall: Type.statSmall,
  rowTitle: Type.rowTitle,
  fine: Type.fine,
  // Older names, now built from the scale: small = caption, default = body.
  small: Type.caption,
  smallBold: { ...Type.caption, fontWeight: 700 },
  default: Type.body,
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
