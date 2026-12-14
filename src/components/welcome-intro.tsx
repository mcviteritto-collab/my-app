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
import Svg, { Rect } from 'react-native-svg';

import { AccentGlow, Colors } from '@/constants/theme';

/**
 * The moving welcome intro: the Faith for Fitness "cross-bell" logo, drawn huge in thin white
 * outlines behind everything, with a light tracing around its edges on a loop, and the solid
 * logo building itself piece by piece in the middle of the screen.
 *
 * Everything is drawn in code from the same six bars as assets/images/brand/logo.svg,
 * so there is no video file to ship and it stays sharp on every screen.
 */

/** The solid logo keeps the brand accent; the outlines behind it are quiet white light. */
const ACCENT = Colors.dark.accent;
const LINE = '#FFFFFF';

// The six bars of the logo, in the 1024 × 1024 space of logo.svg.
type Bar = { x: number; y: number; w: number; h: number; r: number };
const POST: Bar = { x: 472, y: 170, w: 80, h: 684, r: 40 };
const BEAM: Bar = { x: 236, y: 372, w: 552, h: 80, r: 40 };
const PLATE_L: Bar = { x: 166, y: 282, w: 80, h: 260, r: 26 };
const PLATE_R: Bar = { x: 778, y: 282, w: 80, h: 260, r: 26 };
const COLLAR_L: Bar = { x: 110, y: 332, w: 56, h: 160, r: 22 };
const COLLAR_R: Bar = { x: 858, y: 332, w: 56, h: 160, r: 22 };
const BARS = [POST, BEAM, PLATE_L, PLATE_R, COLLAR_L, COLLAR_R];

// The logo's own bounds, so it can be scaled without empty margins.
const BOX = { x: 110, y: 170, w: 804, h: 684 };

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const perimeter = (b: Bar) => 2 * (b.w + b.h) - (8 - 2 * Math.PI) * b.r;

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

function TraceBar({ bar, trace, draw, strokeWidth }: {
  bar: Bar;
  trace: SharedValue<number>;
  draw: SharedValue<number>;
  strokeWidth: number;
}) {
  const p = perimeter(bar);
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
      <AnimatedRect
        x={bar.x}
        y={bar.y}
        width={bar.w}
        height={bar.h}
        rx={bar.r}
        fill="none"
        stroke={LINE}
        strokeOpacity={0.1}
        strokeWidth={strokeWidth}
        strokeDasharray={[p, p]}
        animatedProps={outlineProps}
      />
      <AnimatedRect
        x={bar.x}
        y={bar.y}
        width={bar.w}
        height={bar.h}
        rx={bar.r}
        fill="none"
        stroke={LINE}
        strokeWidth={strokeWidth * 1.6}
        strokeLinecap="round"
        strokeDasharray={[seg, p - seg]}
        animatedProps={traceProps}
      />
    </>
  );
}

const PAD = 20;
/** Where the cross meets the bar, in logo.svg units: the point the outlines line up on. */
const CROSS_Y = BEAM.y + BEAM.h / 2;

function OutlineLogo({ width, crossY, left, trace, draw, drift, opacity }: {
  width: number;
  /** Screen y of the point where the cross meets the bar. */
  crossY: number;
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
      style={[{ position: 'absolute', width, height, left, top: crossY - (CROSS_Y - BOX.y + PAD) * k, opacity }, drift]}>
      <Svg width="100%" height="100%" viewBox={`${BOX.x - PAD} ${BOX.y - PAD} ${BOX.w + 2 * PAD} ${BOX.h + 2 * PAD}`}>
        {BARS.map((bar, i) => (
          <TraceBar key={i} bar={bar} trace={trace} draw={draw} strokeWidth={strokeWidth} />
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
  // (A second, screen-sized copy sits right around the solid logo: see WelcomeLogo.)
  const farW = Math.max(width * 2.6, height * 1.5);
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
      <OutlineLogo width={farW} left={(width - farW) / 2} crossY={centerY} trace={traceFar} draw={draw} drift={farDrift} opacity={0.55} />
    </View>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Foreground: the solid logo builds itself — beam, plates, collars, then the cross rises      */
/* ------------------------------------------------------------------------------------------ */

function Piece({ bar, scale, style }: { bar: Bar; scale: number; style: ReturnType<typeof useAnimatedStyle> }) {
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: (bar.x - BOX.x) * scale,
          top: (bar.y - BOX.y) * scale,
          width: bar.w * scale,
          height: bar.h * scale,
          borderRadius: bar.r * scale,
          backgroundColor: ACCENT,
          boxShadow: AccentGlow,
        },
        style,
      ]}
    />
  );
}

export function WelcomeLogo({ size = 132 }: { size?: number }) {
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const s = size / BOX.w;
  const h = BOX.h * s;

  // The screen-wide outline of the logo, centred on the solid one like an echo.
  const echoDraw = useEntrance(100, 1400, reduceMotion);
  const echoTrace = useSharedValue(0);
  const echoBreathe = useSharedValue(0);
  const echoW = width * 1.12;
  const echoDrift = useAnimatedStyle(() => ({ transform: [{ scale: 1 + echoBreathe.value * 0.04 }] }));

  const beam = useEntrance(250, 450, reduceMotion);
  const plates = useEntrance(550, 420, reduceMotion);
  const collars = useEntrance(720, 420, reduceMotion);
  const post = useEntrance(900, 520, reduceMotion);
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

  const beamStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: beam.value }] }));
  const plateL = useAnimatedStyle(() => ({ opacity: plates.value, transform: [{ translateX: (1 - plates.value) * -size * 0.3 }] }));
  const plateR = useAnimatedStyle(() => ({ opacity: plates.value, transform: [{ translateX: (1 - plates.value) * size * 0.3 }] }));
  const collarL = useAnimatedStyle(() => ({ opacity: collars.value, transform: [{ translateX: (1 - collars.value) * -size * 0.45 }] }));
  const collarR = useAnimatedStyle(() => ({ opacity: collars.value, transform: [{ translateX: (1 - collars.value) * size * 0.45 }] }));
  // The cross grows up from the bar.
  const postStyle = useAnimatedStyle(() => ({
    opacity: post.value > 0 ? 1 : 0,
    transform: [
      { translateY: ((1 - post.value) * POST.h * s) / 2 },
      { scaleY: Math.max(post.value, 0.001) },
    ],
  }));
  // After it is built, the logo breathes gently.
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: 1 + glow.value * 0.035 }] }));

  return (
    <View style={{ width: size, height: h }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: (size - echoW) / 2, top: 0 }}>
        <OutlineLogo width={echoW} left={0} crossY={(CROSS_Y - BOX.y) * s} trace={echoTrace} draw={echoDraw} drift={echoDrift} opacity={1} />
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, pulse]}>
      <Piece bar={BEAM} scale={s} style={beamStyle} />
      <Piece bar={PLATE_L} scale={s} style={plateL} />
      <Piece bar={PLATE_R} scale={s} style={plateR} />
      <Piece bar={COLLAR_L} scale={s} style={collarL} />
      <Piece bar={COLLAR_R} scale={s} style={collarR} />
      <Piece bar={POST} scale={s} style={postStyle} />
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
