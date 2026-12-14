import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { Colors } from '@/constants/theme';

/**
 * The moving welcome intro: the Faith for Fitness "kettlebell cross" logo, drawn huge in thin white
 * outlines behind everything, with a light tracing around its edges on a loop, and the solid
 * logo building itself in the middle of the screen: the bell, then the handle, then the cross.
 *
 * Everything is drawn in code from the same shapes as assets/images/brand/logo.svg,
 * so there is no video file to ship and it stays sharp on every screen.
 */

/** The solid logo keeps the brand accent; the outlines behind it are quiet white light. */
const ACCENT = Colors.dark.accent;
const LINE = '#FFFFFF';

// The solid logo, in the 1024 × 1024 space of logo.svg (filled even-odd).
const HANDLE =
  'M446,160 H578 A150,150 0 0 1 728,310 V340 A150,150 0 0 1 578,490 H446 ' +
  'A150,150 0 0 1 296,340 V310 A150,150 0 0 1 446,160 Z ' +
  'M458,236 H566 A84,84 0 0 1 650,320 V342 A84,84 0 0 1 566,426 H458 ' +
  'A84,84 0 0 1 374,342 V320 A84,84 0 0 1 458,236 Z';
const CROSS =
  'M480,500 L544,500 L544,568 L630,568 L630,632 L544,632 L544,800 L480,800 ' +
  'L480,632 L394,632 L394,568 L480,568 Z';
const BELL_OUTLINE = 'M380.4,872 A265,265 0 1 1 643.6,872 Z';
const BELL = `${BELL_OUTLINE} ${CROSS}`;

// The visible edges of the logo, for the thin outlines, with each one's length.
type Edge = { d: string; length: number };
const EDGES: Edge[] = [
  { d: 'M296,490 V310 A150,150 0 0 1 446,160 H578 A150,150 0 0 1 728,310 V490', length: 963.2 },
  { d: 'M374,416 V320 A84,84 0 0 1 458,236 H566 A84,84 0 0 1 650,320 V416', length: 563.9 },
  { d: BELL_OUTLINE, length: 1652.8 },
  { d: CROSS, length: 1072 },
];

// The logo's own bounds, so it can be scaled without empty margins.
const BOX = { x: 247, y: 160, w: 530, h: 712 };

const AnimatedPath = Animated.createAnimatedComponent(Path);

const easeOut = Easing.out(Easing.cubic);

/** A value that goes 0 → 1 after `delay` ms, or is 1 straight away when motion is reduced. */
function useEntrance(delay: number, duration: number, reduceMotion: boolean) {
  const v = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) return;
    v.value = withDelay(delay, withTiming(1, { duration, easing: easeOut }));
  }, [delay, duration, reduceMotion, v]);
  return v;
}

/* ------------------------------------------------------------------------------------------ */
/* Background: the giant outlined logo with a light running around its edges                   */
/* ------------------------------------------------------------------------------------------ */

function TraceEdge({ edge, trace, draw, strokeWidth }: {
  edge: Edge;
  trace: SharedValue<number>;
  draw: SharedValue<number>;
  strokeWidth: number;
}) {
  const p = edge.length;
  const seg = Math.min(p * 0.22, 260);

  // The thin outline draws itself in once.
  const outlineProps = useAnimatedProps(() => ({
    strokeDashoffset: p * (1 - draw.value),
  }));
  // Then a bright segment keeps running around it.
  const traceProps = useAnimatedProps(() => ({
    strokeDashoffset: -trace.value * p,
    strokeOpacity: draw.value * 0.55,
  }));

  return (
    <>
      <AnimatedPath
        d={edge.d}
        fill="none"
        stroke={LINE}
        strokeOpacity={0.1}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeDasharray={[p, p]}
        animatedProps={outlineProps}
      />
      <AnimatedPath
        d={edge.d}
        fill="none"
        stroke={LINE}
        strokeWidth={strokeWidth * 1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={[seg, p - seg]}
        animatedProps={traceProps}
      />
    </>
  );
}

const PAD = 20;
/** The middle of the cross's arms, in logo.svg units: the point the outlines line up on. */
const ANCHOR_Y = 600;

function OutlineLogo({ width, anchorY, left, trace, draw, drift, opacity }: {
  width: number;
  /** Screen y of the middle of the cross's arms. */
  anchorY: number;
  left: number;
  trace: SharedValue<number>;
  draw: SharedValue<number>;
  drift: ReturnType<typeof useAnimatedStyle>;
  opacity: number;
}) {
  const k = width / (BOX.w + 2 * PAD); // screen points per logo unit
  const height = (BOX.h + 2 * PAD) * k;
  const strokeWidth = 1.5 / k; // about 1.5 points on screen, whatever the size
  return (
    <Animated.View
      style={[{ position: 'absolute', width, height, left, top: anchorY - (ANCHOR_Y - BOX.y + PAD) * k, opacity }, drift]}>
      <Svg width="100%" height="100%" viewBox={`${BOX.x - PAD} ${BOX.y - PAD} ${BOX.w + 2 * PAD} ${BOX.h + 2 * PAD}`}>
        {EDGES.map((edge, i) => (
          <TraceEdge key={i} edge={edge} trace={trace} draw={draw} strokeWidth={strokeWidth} />
        ))}
      </Svg>
    </Animated.View>
  );
}

export function WelcomeBackground() {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  const draw = useEntrance(100, 1400, reduceMotion);
  const traceFar = useSharedValue(0.5);
  const breathe = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    traceFar.value = withRepeat(withTiming(1.5, { duration: 7600, easing: Easing.linear }), -1, false);
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [breathe, reduceMotion, traceFar]);

  // A huge copy of the logo outline that runs off the edges of the screen.
  // (A second, smaller copy sits right around the solid logo: see WelcomeLogo.)
  const farW = Math.max(width * 2, height * 1.1);
  const centerY = height * 0.42;

  const farDrift = useAnimatedStyle(() => ({
    transform: [
      { translateY: 12 - breathe.value * 24 },
      { scale: 1.04 - breathe.value * 0.04 },
      { rotate: `${-8 + breathe.value * 3}deg` },
    ],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <OutlineLogo width={farW} left={(width - farW) / 2} anchorY={centerY} trace={traceFar} draw={draw} drift={farDrift} opacity={0.55} />
    </View>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Foreground: the solid logo builds itself: the bell, the handle, then the cross cuts through */
/* ------------------------------------------------------------------------------------------ */

const VIEWBOX = `${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`;

function Shape({ d, style, children }: { d: string; style: ReturnType<typeof useAnimatedStyle>; children?: React.ReactNode }) {
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox={VIEWBOX}>
        <Path d={d} fill={ACCENT} fillRule="evenodd" />
      </Svg>
      {children}
    </Animated.View>
  );
}

/** `size` is the logo's width in points; it is taller than it is wide. */
export function WelcomeLogo({ size = 104 }: { size?: number }) {
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const s = size / BOX.w;
  const h = BOX.h * s;

  // A larger outline of the logo, centred on the solid one like an echo.
  const echoDraw = useEntrance(100, 1400, reduceMotion);
  const echoTrace = useSharedValue(0);
  const echoBreathe = useSharedValue(0);
  const echoW = width * 0.8;
  const echoDrift = useAnimatedStyle(() => ({ transform: [{ scale: 1 + echoBreathe.value * 0.04 }] }));

  const bell = useEntrance(250, 500, reduceMotion);
  const handle = useEntrance(600, 450, reduceMotion);
  const cross = useEntrance(1000, 500, reduceMotion);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    echoTrace.value = withRepeat(withTiming(1, { duration: 4800, easing: Easing.linear }), -1, false);
    echoBreathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
    glow.value = withDelay(
      1300,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );
  }, [echoBreathe, echoTrace, glow, reduceMotion]);

  // The bell swells into place.
  const bellStyle = useAnimatedStyle(() => ({ opacity: bell.value, transform: [{ scale: 0.7 + bell.value * 0.3 }] }));
  // The handle drops down onto it.
  const handleStyle = useAnimatedStyle(() => ({
    opacity: handle.value,
    transform: [{ translateY: (1 - handle.value) * -h * 0.25 }],
  }));
  // The bell starts solid; then the cross is cut through it.
  const plugStyle = useAnimatedStyle(() => ({ opacity: 1 - cross.value }));
  // A soft lime light behind the logo that comes up with the cross, then breathes.
  const glowStyle = useAnimatedStyle(() => ({ opacity: cross.value * (0.7 + glow.value * 0.3) }));
  // After it is built, the logo breathes gently.
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: 1 + glow.value * 0.035 }] }));

  const halo = size * 1.6;

  return (
    <View style={{ width: size, height: h }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: (size - echoW) / 2, top: 0 }}>
        <OutlineLogo width={echoW} left={0} anchorY={(ANCHOR_Y - BOX.y) * s} trace={echoTrace} draw={echoDraw} drift={echoDrift} opacity={1} />
      </View>
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', width: halo, height: halo, left: (size - halo) / 2, top: (ANCHOR_Y - BOX.y) * s - halo / 2 }, glowStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="logoGlow" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={ACCENT} stopOpacity={0.35} />
              <Stop offset="0.5" stopColor={ACCENT} stopOpacity={0.1} />
              <Stop offset="1" stopColor={ACCENT} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Path d="M0,0 H100 V100 H0 Z" fill="url(#logoGlow)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, pulse]}>
        <Shape d={HANDLE} style={handleStyle} />
        <Shape d={BELL} style={bellStyle}>
          <Animated.View style={[StyleSheet.absoluteFill, plugStyle]}>
            <Svg width="100%" height="100%" viewBox={VIEWBOX}>
              <Path d={CROSS} fill={ACCENT} />
            </Svg>
          </Animated.View>
        </Shape>
      </Animated.View>
    </View>
  );
}

/** Fades and slides a block up into place after `delay` ms. */
export function Rise({ delay, children, distance = 16 }: { delay: number; children: React.ReactNode; distance?: number }) {
  const reduceMotion = useReducedMotion();
  const v = useEntrance(delay, 600, reduceMotion);
  const style = useAnimatedStyle(() => ({
    opacity: v.value,
    transform: [{ translateY: (1 - v.value) * distance }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
