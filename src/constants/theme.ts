/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform, type TextStyle } from 'react-native';

// Faith for Fitness is a dark, high-contrast app in every mode.
// The palette: background → card surface → text, one main accent (lime) and one secondary accent (gold).
const brand = {
  /** Page background. */
  background: '#0A0A0A',
  /** Card surface: see-through "glass", so the top glow shows through softly. */
  backgroundElement: 'rgba(255,255,255,0.06)',
  /** Raised surface inside a card: pressed/selected states, day circles, secondary buttons. */
  backgroundSelected: 'rgba(255,255,255,0.11)',
  /** Thin edge around glass cards and round icon buttons. */
  glassBorder: 'rgba(255,255,255,0.10)',
  /** Primary text. */
  text: '#FFFFFF',
  /** Secondary text: 4.9:1 or better everywhere, including glass cards over the top glow (WCAG AA is 4.5:1). */
  textSecondary: '#B3B3B3',
  /** Main accent: buttons, active tab, progress, streak. */
  accent: '#C6F432',
  accentSoft: '#26300D',
  /** Text and icons on a lime fill. */
  onAccent: '#0A0A0A',
  /** Secondary accent, used for faith moments: verse references and grace days. */
  accentAlt: '#F5C451',
  /** Text on gradient hero cards, and the white button that sits on them. */
  onGradient: '#FFFFFF',
  border: '#2B2B2B',
  danger: '#FF6B6B',
} as const;

export const Colors = { light: brand, dark: brand } as const;

/**
 * The orange-to-pink gradient is reserved for the Today's Workout card.
 * Deepened from #FF7A18 so white text stays readable (about 4.9:1 at its lightest point).
 */
export const FeaturedGradient = ['#C9430A', '#C2185B'] as const;

/**
 * Hero-card gradients for everywhere else, one per goal (never the orange-to-pink above).
 * Every color keeps white text at 4.5:1 or better (WCAG AA), even at its lightest point.
 */
export const GoalGradients = {
  'lose-weight': ['#9B3BE0', '#3B0A6B'], // purple, 5.1:1
  'build-muscle': ['#5B5BFF', '#1A1A6E'], // blue, 4.8:1
  'get-active': ['#0B7F57', '#0B5F5A'], // green, 5.0:1 (was #18C98A, 2.2:1)
  'more-energy': ['#A85F00', '#6B3A00'], // amber gold, 4.9:1 (was #FFC531, 1.6:1)
} as const;

/** Corner radius for every card, so they all match. */
export const CardRadius = 20;

/**
 * The soft lime glow at the top of every screen, fading into the page background.
 * Deep enough that even gray text on a glass card at its brightest point stays readable
 * (4.9:1; white text 12:1, lime 8:1). A brighter lime dropped gray text below WCAG AA.
 */
export const ScreenGlow = {
  colors: ['#2A3A0B', '#151C07', '#0A0A0A'],
  locations: [0, 0.45, 1],
  height: 460,
} as const;

/** The soft lime halo around the main action button. */
export const AccentGlow = '0px 0px 22px rgba(198, 244, 50, 0.45)';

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
  screenTitle: { fontSize: 34, lineHeight: 39, fontWeight: 600, letterSpacing: -0.8 },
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
