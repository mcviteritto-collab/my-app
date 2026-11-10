import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';
import { workoutsThisWeek } from '@/lib/progress';

const COLORS = ['#C6F432', '#FFFFFF', '#FFC531', '#FF7A18', '#5B5BFF', '#18C98A', '#FF6B6B'];
const PIECES = 70;
const DURATION = 2800;

type Piece = { x: number; drift: number; size: number; color: string; delay: number; spin: number; round: boolean };

function makePieces(width: number): Piece[] {
  return Array.from({ length: PIECES }, (_, i) => ({
    x: Math.random() * width,
    drift: (Math.random() - 0.5) * 160,
    size: 6 + Math.random() * 8,
    color: COLORS[i % COLORS.length],
    delay: Math.random() * 500,
    spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720),
    round: Math.random() < 0.3,
  }));
}

function ConfettiPiece({ piece, height }: { piece: Piece; height: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(piece.delay, withTiming(1, { duration: DURATION - piece.delay, easing: Easing.in(Easing.quad) }));
  }, [piece.delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value > 0.85 ? (1 - t.value) / 0.15 : 1,
    transform: [
      { translateY: -40 + t.value * (height + 80) },
      { translateX: piece.drift * t.value },
      { rotate: `${piece.spin * t.value}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: piece.x,
          width: piece.size,
          height: piece.round ? piece.size : piece.size * 1.6,
          borderRadius: piece.round ? piece.size / 2 : 2,
          backgroundColor: piece.color,
        },
        style,
      ]}
    />
  );
}

/**
 * Confetti and a banner when the user hits a goal: one of their personal goals,
 * or their workouts for the week. Lives in the root layout so it shows on any screen.
 */
export function Celebration() {
  const { user, profile } = useSession();
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const [burst, setBurst] = useState<{ id: number; title: string; pieces: Piece[] } | null>(null);

  const doneGoals = profile.goals.filter((g) => g.progress >= g.target).map((g) => g.id);
  const weekTarget = profile.answers?.daysPerWeek ?? 0;
  const weekHit = weekTarget > 0 && workoutsThisWeek(profile) >= weekTarget;
  const prev = useRef<{ user?: string; goals: string[]; known: string[]; weekHit: boolean } | null>(null);

  useEffect(() => {
    const before = prev.current;
    prev.current = { user: user?.id, goals: doneGoals, known: profile.goals.map((g) => g.id), weekHit };
    // Only celebrate changes while using the app, not what was already true when it opened.
    if (!before || before.user !== user?.id) return;
    const newlyDone = profile.goals.find(
      (g) => doneGoals.includes(g.id) && !before.goals.includes(g.id) && before.known.includes(g.id)
    );
    const title = newlyDone
      ? `Goal reached: ${newlyDone.title}`
      : weekHit && !before.weekHit
        ? `You hit ${weekTarget} workouts this week!`
        : null;
    if (title) setBurst((b) => ({ id: (b?.id ?? 0) + 1, title, pieces: makePieces(width) }));
    // The joined ids capture every change that matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, doneGoals.join(), weekHit]);

  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setBurst(null), DURATION + 600);
    return () => clearTimeout(timer);
  }, [burst]);

  if (!burst) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]}>
      {burst.pieces.map((p, i) => (
        <ConfettiPiece key={`${burst.id}-${i}`} piece={p} height={height} />
      ))}
      <SafeAreaView edges={['top']} style={styles.bannerWrap}>
        <View style={[styles.banner, { backgroundColor: theme.accent }]}>
          <ThemedText style={[styles.bannerText, { color: theme.onAccent }]}>🎉 {burst.title}</ThemedText>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Taps go straight through to the screen underneath.
  overlay: { pointerEvents: 'none' },
  piece: { position: 'absolute', top: 0 },
  bannerWrap: { alignItems: 'center', paddingHorizontal: Spacing.three },
  banner: {
    marginTop: Spacing.three,
    borderRadius: 999,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    maxWidth: 520,
  },
  bannerText: { fontSize: 16, lineHeight: 22, fontWeight: 900, textAlign: 'center' },
});
