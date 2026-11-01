/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform, type TextStyle } from 'react-native';

// Faith for Fitness is a dark, high-contrast app in every mode, with an electric-lime accent.
const brand = {
  text: '#FFFFFF',
  background: '#0A0A0A',
  backgroundElement: '#161616',
  backgroundSelected: '#262626',
  // ~8.6:1 contrast on cards (#161616) and ~9.6:1 on the page background, well past WCAG AA (4.5:1).
  textSecondary: '#B3B3B3',
  accent: '#C6F432',
  accentSoft: '#26300D',
  onAccent: '#0A0A0A',
  border: '#2B2B2B',
  danger: '#FF6B6B',
} as const;

export const Colors = { light: brand, dark: brand } as const;

/** Hero-card gradients, one per goal. */
export const GoalGradients = {
  'lose-weight': ['#FF7A18', '#C2185B'],
  'build-muscle': ['#5B5BFF', '#1A1A6E'],
  'get-active': ['#18C98A', '#0B5F5A'],
  'more-energy': ['#FFC531', '#E2531A'],
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/**
 * The app's type scale. Use these instead of one-off font sizes.
 * ALL CAPS is only for `label`; headings and titles use normal capitalization.
 */
export const Type = {
  /** Page headings: "Let's go, Sam", "Meal prep", "Goals". */
  screenTitle: { fontSize: 30, lineHeight: 36, fontWeight: 900, letterSpacing: -0.5 },
  /** The main line of a card. */
  cardTitle: { fontSize: 18, lineHeight: 24, fontWeight: 800 },
  /** Small all-caps label above a section, like "VERSE OF THE DAY". */
  label: { fontSize: 12, lineHeight: 16, fontWeight: 800, letterSpacing: 1.2, textTransform: 'uppercase' },
  /** Regular reading text. */
  body: { fontSize: 16, lineHeight: 24, fontWeight: 500 },
  /** Supporting text: details, hints, stats. */
  caption: { fontSize: 14, lineHeight: 20, fontWeight: 500 },
} as const satisfies Record<string, TextStyle>;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 40 }) ?? 0;
export const MaxContentWidth = 800;
