/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform, type TextStyle } from 'react-native';

// Faith for Fitness is a dark, high-contrast app in every mode.
// The look: near-black pages, warm off-white text, thin-edged dark panels, heavy condensed
// all-caps headlines and one bright accent, with a soft white glow at the top of each screen.

/**
 * The one accent color. Lime matches the logo and app icon; 'orange' is the warmer
 * Life Reset-style option. Change this one word to switch the whole app.
 */
export const ACCENT: 'lime' | 'orange' = 'lime';

const accents = {
  lime: { accent: '#C6F432', accentSoft: '#1E260A', glow: 'rgba(198, 244, 50, 0.40)' },
  orange: { accent: '#FF6A13', accentSoft: '#2E1606', glow: 'rgba(255, 106, 19, 0.40)' },
} as const;
const a = accents[ACCENT];

const brand = {
  /** Page background: near black. */
  background: '#070707',
  /** Card surface: a solid dark panel with a thin light edge. */
  backgroundElement: '#121212',
  /** Raised surface inside a card: pressed/selected states, day circles, secondary buttons. */
  backgroundSelected: '#1E1E1E',
  /** Thin edge around cards and round icon buttons. */
  glassBorder: 'rgba(255,255,255,0.12)',
  /** Primary text: warm off-white, softer than pure white on black. */
  text: '#F4F1EC',
  /** Secondary text: 7:1 or better on the page and on cards (WCAG AA is 4.5:1). */
  textSecondary: '#A9A59F',
  /** Main accent: buttons, active tab, progress, streak. */
  accent: a.accent,
  accentSoft: a.accentSoft,
  /** Text and icons on an accent fill. */
  onAccent: '#070707',
  /** Secondary accent, used for faith moments: verse references and grace days. */
  accentAlt: '#F5C451',
  /** Text on hero cards, and the light button that sits on them. */
  onGradient: '#FFFFFF',
  border: '#262626',
  danger: '#FF6B6B',
} as const;

export const Colors = { light: brand, dark: brand } as const;

/**
 * Today's Workout card: a dark panel lit from one corner by the accent.
 * White text stays well above 4.5:1 everywhere on it.
 */
export const FeaturedGradient =
  ACCENT === 'lime' ? (['#2C3A0C', '#0E1204'] as const) : (['#4A1F06', '#140904'] as const);

/**
 * Hero-card gradients for everywhere else, one per goal: deep, dark tints so the cards
 * sit quietly on the black page. White text is 10:1 or better on all of them.
 */
export const GoalGradients = {
  'lose-weight': ['#34214A', '#100B16'], // deep purple
  'build-muscle': ['#1F2650', '#0B0D19'], // deep blue
  'get-active': ['#0F3A2C', '#06120E'], // deep green
  'more-energy': ['#45300C', '#140E05'], // deep amber
} as const;

/** Corner radius for every card, so they all match. Tighter corners give the sharper look. */
export const CardRadius = 12;

/** Corner radius for buttons, tabs, chips and fields. */
export const ControlRadius = 10;

/**
 * The soft white glow at the top of every screen, fading into the page background,
 * like light from above. Gray text on a card stays above 6:1 even at its brightest point.
 */
export const ScreenGlow = {
  colors: ['#1F1F1F', '#101010', '#070707'],
  locations: [0, 0.45, 1],
  height: 420,
} as const;

/** The soft accent halo around the main action button. */
export const AccentGlow = `0px 0px 22px ${a.glow}`;

/** Bold condensed display face (Anton, SIL Open Font License) for headlines and big numbers. */
export const DisplayFont = 'Anton-Regular';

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
 * Page headings and big numbers use the condensed display face in ALL CAPS; small labels are caps too.
 */
export const Type = {
  /** Page headings: "LET'S GO, SAM", "MEAL PREP", "GOALS". */
  screenTitle: {
    fontFamily: DisplayFont,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: 400,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  /** Big numbers: streak days, workouts this week. */
  stat: { fontFamily: DisplayFont, fontSize: 40, lineHeight: 46, fontWeight: 400, letterSpacing: 0.5 },
  /** The main line of a card. */
  cardTitle: { fontSize: 18, lineHeight: 24, fontWeight: 800 },
  /** Small all-caps label above a section, like "VERSE OF THE DAY". */
  label: { fontSize: 12, lineHeight: 16, fontWeight: 800, letterSpacing: 1.6, textTransform: 'uppercase' },
  /** Regular reading text. */
  body: { fontSize: 16, lineHeight: 24, fontWeight: 500 },
  /** Supporting text: details, hints, stats. */
  caption: { fontSize: 14, lineHeight: 20, fontWeight: 500 },
  /** Smaller numbers inside a card: a price, a calorie total, a friend's streak. */
  statSmall: { fontFamily: DisplayFont, fontSize: 28, lineHeight: 34, fontWeight: 400, letterSpacing: 0.5 },
  /** The name on a list row or option: a workout day, a recipe, a goal. */
  rowTitle: { fontSize: 16, lineHeight: 22, fontWeight: 800 },
  /** Fine print: notes under a row, sources, the disclaimer. */
  fine: { fontSize: 12, lineHeight: 16, fontWeight: 500 },
  /** The emoji at the start of a list row, the same size on every screen. */
  rowEmoji: { fontSize: 28, lineHeight: 36 },
  /** The title in the bar at the top of a pushed screen, in the headline face. */
  headerTitle: { fontFamily: DisplayFont, fontSize: 20, lineHeight: 26, fontWeight: 400, letterSpacing: 0.6, textTransform: 'uppercase' },
} as const satisfies Record<string, TextStyle>;

/** How see-through anything tappable gets while it's pressed, so every tap feels the same. */
export const PressedOpacity = 0.75;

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
