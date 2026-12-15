import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, IconText, type LucideIcon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import {
  AccentGlow,
  BottomTabInset,
  CardRadius,
  Colors,
  ControlRadius,
  FeaturedGradient,
  GoalGradients,
  MaxContentWidth,
  PressedOpacity,
  ScreenGlow,
  Spacing,
  Type,
} from '@/constants/theme';
import type { GoalId } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';

/** Scrollable page with safe-area padding, a readable max width, and the soft glow at the top. */
export function Screen({ children, tabs = false }: PropsWithChildren<{ tabs?: boolean }>) {
  const theme = useTheme();
  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      <LinearGradient
        colors={ScreenGlow.colors}
        locations={ScreenGlow.locations}
        style={styles.glow}
        pointerEvents="none"
      />
      <SafeAreaView edges={['top']} style={styles.flex}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.screen, { paddingBottom: (tabs ? BottomTabInset : 0) + Spacing.six }]}>
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.glassBorder }, style]}>
      {children}
    </View>
  );
}

/** Square-cornered icon button with a thin edge, for headers (bell, menu). */
export function GlassIconButton({
  icon,
  label,
  onPress,
  dot = false,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  /** Small accent dot, e.g. "reminders are on". */
  dot?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: theme.backgroundElement, borderColor: theme.glassBorder },
        pressed && styles.pressed,
      ]}>
      <Icon icon={icon} />
      {dot && <View style={[styles.iconDot, { backgroundColor: theme.accent }]} />}
    </Pressable>
  );
}

/** A card you can tap. */
export function PressableCard({
  children,
  onPress,
  style,
}: PropsWithChildren<{ onPress: () => void; style?: StyleProp<ViewStyle> }>) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.glassBorder },
        pressed && styles.pressed,
        style,
      ]}>
      {children}
    </Pressable>
  );
}

/** Big gradient card used for workouts, plans and other featured content. */
export function HeroCard({
  goal,
  emoji,
  eyebrow,
  title,
  meta,
  onPress,
  tall = false,
  featured = false,
  children,
}: PropsWithChildren<{
  goal: GoalId;
  emoji: string;
  eyebrow?: string;
  title: string;
  meta?: string;
  onPress?: () => void;
  tall?: boolean;
  /** Today's Workout only: uses the accent-lit featured gradient and edge instead of the goal's colors. */
  featured?: boolean;
}>) {
  const theme = useTheme();
  const body = (
    <LinearGradient
      colors={featured ? FeaturedGradient : GoalGradients[goal]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      // A thin edge, in the accent on Today's Workout, like a lit panel.
      style={[styles.hero, { borderColor: featured ? theme.accent : theme.glassBorder }, tall && styles.heroTall]}>
      <ThemedText style={styles.heroEmoji}>{emoji}</ThemedText>
      <View style={styles.heroText}>
        {eyebrow ? <ThemedText style={styles.heroEyebrow}>{eyebrow}</ThemedText> : null}
        <ThemedText style={[styles.heroTitle, tall && styles.heroTitleTall]}>{title}</ThemedText>
        {meta ? <ThemedText style={styles.heroMeta}>{meta}</ThemedText> : null}
        {children}
      </View>
    </LinearGradient>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      {body}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  icon,
}: {
  title: string;
  onPress: () => void;
  /** Optional icon in front of the title. */
  icon?: LucideIcon;
  /** `outline` is a quiet, bordered button for a status (like "Current plan"), not an action. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'light' | 'outline';
  disabled?: boolean;
}) {
  const theme = useTheme();
  const bg = {
    primary: theme.accent,
    secondary: theme.backgroundSelected,
    ghost: 'transparent',
    light: theme.onGradient,
    outline: 'transparent',
  }[variant];
  const fg = {
    primary: theme.onAccent,
    secondary: theme.text,
    ghost: theme.accent,
    light: theme.background,
    outline: theme.textSecondary,
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1.5, borderColor: theme.border },
        // The main action glows softly, like a light source on the dark page.
        variant === 'primary' && !disabled && { boxShadow: AccentGlow },
        (pressed || disabled) && styles.pressed,
      ]}>
      {icon ? (
        <IconText icon={icon} color={fg} style={styles.buttonText}>
          {title}
        </IconText>
      ) : (
        <ThemedText style={[styles.buttonText, { color: fg }]}>{title}</ThemedText>
      )}
    </Pressable>
  );
}

/** Selectable option tile. */
export function Choice({
  label,
  detail,
  selected,
  multi = false,
  onPress,
}: {
  label: string;
  detail?: string;
  selected: boolean;
  /** One of several picks: shows a tick box instead of acting like a radio button. */
  multi?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: selected } : { selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        multi && styles.choiceRow,
        {
          backgroundColor: selected ? theme.accentSoft : theme.backgroundElement,
          borderColor: selected ? theme.accent : theme.border,
        },
        pressed && styles.pressed,
      ]}>
      <View style={multi ? styles.choiceText : undefined}>
        <ThemedText style={styles.choiceLabel}>{label}</ThemedText>
        {detail ? (
          <ThemedText type="small" themeColor="textSecondary">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      {multi && (
        <View
          style={[
            styles.tick,
            { borderColor: selected ? theme.accent : theme.textSecondary },
            selected && { backgroundColor: theme.accent },
          ]}>
          {selected && <Icon icon={Check} color={theme.onAccent} />}
        </View>
      )}
    </Pressable>
  );
}

/**
 * The Week 1 · Week 2 · … picker on the plan screens. Same corners, edge and lettering as the
 * section buttons, so every picker in the app looks alike.
 */
export function WeekChips({
  weeks,
  value,
  onChange,
  current,
  locked,
}: {
  weeks: readonly number[];
  value: number;
  onChange: (week: number) => void;
  /** This week: marked with ▸. */
  current?: number;
  /** Weeks that need Plus: marked with a lock. */
  locked?: (week: number) => boolean;
}) {
  const theme = useTheme();
  // Up to 4 weeks fit on one line; more wrap into rows of four.
  const wrap = weeks.length > 4;
  return (
    <View style={[styles.weeks, wrap && styles.weeksWrap]}>
      {weeks.map((w) => {
        const selected = w === value;
        return (
          <Pressable
            key={w}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(w)}
            style={({ pressed }) => [
              styles.weekChip,
              wrap && styles.weekChipWrap,
              {
                backgroundColor: selected ? theme.accent : theme.backgroundElement,
                borderColor: selected ? theme.accent : theme.glassBorder,
              },
              pressed && styles.pressed,
            ]}>
            <ThemedText
              numberOfLines={1}
              style={[styles.segmentText, { color: selected ? theme.onAccent : theme.text }]}>
              {w === current ? '▸ ' : ''}Week {w}
              {locked?.(w) ? ' 🔒' : ''}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A row of section buttons (like Meal Prep | Calories | Daniel Fast). */
export function Segments<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.segments, { backgroundColor: theme.backgroundElement }]}>
      {options.map((o) => {
        const selected = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.id)}
            style={({ pressed }) => [
              styles.segment,
              selected && { backgroundColor: theme.accent },
              pressed && styles.pressed,
            ]}>
            <ThemedText
              numberOfLines={1}
              style={[styles.segmentText, { color: selected ? theme.onAccent : theme.textSecondary }]}>
              {o.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <Eyebrow>{label}</Eyebrow>
      <TextInput
        placeholderTextColor={theme.textSecondary}
        style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
        {...props}
      />
    </View>
  );
}

/** How many blocks the progress bar is split into, like an XP meter. */
const PROGRESS_BLOCKS = 20;

/** A segmented XP-style meter: blocks light up in the accent as `value` goes from 0 to 1. */
export function ProgressBar({ value }: { value: number }) {
  const theme = useTheme();
  const v = Math.max(0, Math.min(1, value));
  const lit = v * PROGRESS_BLOCKS;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}
      style={styles.track}>
      {Array.from({ length: PROGRESS_BLOCKS }, (_, i) => (
        <View key={i} style={[styles.block, { backgroundColor: theme.backgroundSelected }]}>
          {/* A block can be part-lit, so the meter still moves smoothly. */}
          <View
            style={[styles.fill, { width: `${Math.max(0, Math.min(1, lit - i)) * 100}%`, backgroundColor: theme.accent }]}
          />
        </View>
      ))}
    </View>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: theme.accent }]}>
      <ThemedText style={[styles.badgeText, { color: theme.onAccent }]}>{children}</ThemedText>
    </View>
  );
}

/** Small all-caps label above a section or value, with an optional icon in front. */
export function Eyebrow({ children, icon }: { children: ReactNode; icon?: LucideIcon }) {
  if (icon) {
    return (
      <IconText icon={icon} themeColor="textSecondary" style={styles.eyebrow}>
        {children}
      </IconText>
    );
  }
  return (
    <ThemedText themeColor="textSecondary" style={styles.eyebrow}>
      {children}
    </ThemedText>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.heading}>
      <ThemedText style={styles.headingText}>{title}</ThemedText>
      {subtitle ? (
        <ThemedText type="body" themeColor="textSecondary">
          {subtitle}
        </ThemedText>
      ) : null}
    </View>
  );
}

export function Disclaimer() {
  return (
    <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
      This app is general guidance, not medical advice. Check with a doctor before starting a new exercise or diet
      plan, especially if you have a health condition.
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    padding: Spacing.three,
    gap: Spacing.three,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: ScreenGlow.height },
  card: { borderRadius: CardRadius, borderWidth: 1, padding: Spacing.three + 2, gap: Spacing.two },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: ControlRadius,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4 },
  pressed: { opacity: PressedOpacity },
  hero: {
    borderRadius: CardRadius,
    borderWidth: 1,
    padding: Spacing.four,
    minHeight: 170,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  heroTall: { minHeight: 260 },
  heroEmoji: { fontSize: 44, lineHeight: 52 },
  heroText: { gap: Spacing.one },
  // Full-strength white on gradients so small text stays readable.
  heroEyebrow: { ...Type.label, color: Colors.dark.onGradient },
  // Hero titles use the condensed all-caps display face, like page headings.
  heroTitle: { ...Type.screenTitle, color: Colors.dark.onGradient, fontSize: 28, lineHeight: 34 },
  heroTitleTall: { fontSize: Type.screenTitle.fontSize + 2, lineHeight: Type.screenTitle.lineHeight + 2 },
  heroMeta: { ...Type.caption, color: Colors.dark.onGradient, fontWeight: 600 },
  button: {
    minHeight: 54,
    borderRadius: ControlRadius,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  buttonText: { fontSize: 15, lineHeight: 20, fontWeight: 900, letterSpacing: 1.4, textTransform: 'uppercase' },
  choice: { borderRadius: CardRadius, borderWidth: 1.5, padding: Spacing.three, gap: Spacing.half },
  choiceLabel: Type.rowTitle,
  choiceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  choiceText: { flex: 1, gap: Spacing.half },
  tick: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', borderRadius: ControlRadius, padding: Spacing.one, gap: Spacing.one },
  weeks: { flexDirection: 'row', gap: Spacing.two },
  weeksWrap: { flexWrap: 'wrap' },
  weekChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: ControlRadius,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
  weekChipWrap: { flex: 0, width: '23%', flexGrow: 1 },
  segment: { flex: 1, minHeight: 40, borderRadius: ControlRadius - 3, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.one },
  segmentText: { fontSize: 12, lineHeight: 18, fontWeight: 900, letterSpacing: 0.8, textTransform: 'uppercase' },
  field: { gap: Spacing.one },
  input: { minHeight: 54, borderRadius: ControlRadius, borderWidth: 1, paddingHorizontal: Spacing.three, fontSize: 16 },
  track: { flexDirection: 'row', gap: 3, height: 8 },
  block: { flex: 1, borderRadius: 1.5, overflow: 'hidden' },
  fill: { height: '100%' },
  badge: { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: Spacing.two + 2, paddingVertical: 3 },
  badgeText: { fontSize: 11, lineHeight: 14, fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase' },
  eyebrow: Type.label,
  heading: { gap: Spacing.one, marginTop: Spacing.two },
  headingText: Type.screenTitle,
  disclaimer: { ...Type.fine, marginTop: Spacing.two },
});
