/**
 * Faith for Fitness "Motion" trainer: a simple 2D figure posed by joint angles (or by where
 * a hand or foot should be) and animated between key poses. Pure math here; the shapes to
 * draw come from src/lib/figure-draw.ts.
 *
 * Angles are in degrees, absolute (not relative to the parent bone), measured from
 * straight DOWN and turning toward the direction the figure faces (+x):
 *   0 = down · 90 = forward · 180 = up · -90 = backward
 * Side view faces right. In front view, "left" limbs are on the viewer's left.
 */
export type Pt = [number, number];

export type Pose = {
  /** Hip → neck. 180 = standing tall, 150 = leaning forward, 90 = lying face-forward. */
  torso: number;
  /** Head tilt relative to the torso line. */
  head?: number;
  /** Bends the spine: + pushes the belly side out, - rounds the back. */
  arch?: number;
  /** Lifts the shoulders toward the ears (px). */
  shrug?: number;
  /** Where the hips are, for moves anchored by the hips. */
  hip?: Pt;
  lUpper?: number;
  lFore?: number;
  rUpper?: number;
  rFore?: number;
  lThigh?: number;
  lShin?: number;
  rThigh?: number;
  rShin?: number;
  /** Put a hand (or ankle) at this point instead of using angles; the elbow (or knee) bends to fit. */
  lHand?: Pt;
  rHand?: Pt;
  lFoot?: Pt;
  rFoot?: Pt;
  /** Rising on the toes (degrees the foot tips down). */
  toes?: number;
  /** Arm length on screen (1 = full). Below 1 = the arms swing toward or away from the viewer. */
  reach?: number;
  /** Same idea for the legs. */
  legReach?: number;
};

/** Equipment and scenery drawn with the figure. Points use the same 200×200 space. */
export type Prop =
  /** Held in the hands ('both' unless a hand is given). */
  | { kind: 'dumbbell' | 'kettlebell' | 'handle'; hand?: 'l' | 'r' }
  /** Held with both hands. */
  | { kind: 'barbell' | 'plate' }
  /** A cable from a pulley to the hands; `tower` is where the machine's column stands. */
  | { kind: 'cable'; from: Pt; tower?: number; hand?: 'l' | 'r' }
  | { kind: 'bench'; x: [number, number]; y: number }
  /** A seat with a backrest (chairs, incline benches, machine seats). */
  | { kind: 'seat'; seat: Pt; back: Pt; length?: number }
  | { kind: 'box'; x: [number, number]; y: number }
  | { kind: 'wall'; x: number }
  /** A bar to hang from or press on, held up by a post at the far end. */
  | { kind: 'bar'; x: [number, number]; y: number }
  /** A plain padded surface from a to b. */
  | { kind: 'pad'; a: Pt; b: Pt }
  /** Machine roller pad that rides on the ankles. */
  | { kind: 'roller' }
  /** Leg-press plate under the feet. */
  | { kind: 'footplate' }
  | { kind: 'treadmill' }
  | { kind: 'rope' };

export type FigureMove = {
  view: 'side' | 'front';
  /** 'feet' keeps the near foot planted (uses lThigh/lShin); 'hips' uses each pose's `hip`. */
  anchor: 'feet' | 'hips';
  /** Where the planted ankle sits (anchor 'feet'). */
  ankleX?: number;
  ankleY?: number;
  /** Key poses for one rep. */
  poses: Pose[];
  /** Seconds for one full rep. */
  seconds: number;
  /** Loop through the poses in a circle instead of forward-then-back (arm circles, walking). */
  cycle?: boolean;
  props?: Prop[];
  /** Bend elbows / knees the other way when hands or feet are placed by target. */
  flipElbows?: boolean;
  flipKnees?: boolean;
};

export const GROUND_Y = 172;
/** Where a standing ankle sits. */
export const ANKLE_Y = GROUND_Y - 4;
/** Lowest the tip of a shoe may reach (the shoe is drawn thick, so this keeps it on the floor line). */
const TOE_FLOOR = GROUND_Y - 0.5;

export const LEN = { torso: 50, neck: 6, headR: 11, upper: 27, fore: 26, thigh: 37, shin: 36, foot: 11 };
const SHOULDER_DROP = 5;
const FRONT = { shoulder: 13, hip: 7 };

export type Limb = { shoulder: Pt; elbow: Pt; hand: Pt; hip: Pt; knee: Pt; ankle: Pt; toe: Pt };
export type Skeleton = { head: Pt; neck: Pt; hip: Pt; shoulderMid: Pt; l: Limb; r: Limb };

const rad = (d: number) => (d * Math.PI) / 180;
export const dir = (a: number, len: number): Pt => [Math.sin(rad(a)) * len, Math.cos(rad(a)) * len];
const add = (p: Pt, v: Pt): Pt => [p[0] + v[0], p[1] + v[1]];
const sub = (p: Pt, v: Pt): Pt => [p[0] - v[0], p[1] - v[1]];
/** The angle (our convention) pointing from a to b. */
export const angleOf = (a: Pt, b: Pt) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** Two-bone reach: the middle joint and the end point for a limb aiming at `target`. */
function reachFor(root: Pt, target: Pt, a: number, b: number, sign: number): [Pt, Pt] {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const full = Math.hypot(dx, dy) || 0.01;
  const d = clamp(full, Math.abs(a - b) + 0.01, a + b - 0.01);
  const ux = dx / full;
  const uy = dy / full;
  const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * sign;
  const joint: Pt = [root[0] + a * (Math.cos(al) * ux - Math.sin(al) * uy), root[1] + a * (Math.sin(al) * ux + Math.cos(al) * uy)];
  return [joint, [root[0] + ux * d, root[1] + uy * d]];
}

/** Joint positions for one pose. */
export function skeleton(move: FigureMove, pose: Pose): Skeleton {
  const front = move.view === 'front';
  let hip: Pt;
  if (move.anchor === 'feet') {
    const ankle: Pt = [move.ankleX ?? 100, move.ankleY ?? ANKLE_Y];
    hip = sub(sub(ankle, dir(pose.lShin ?? 0, LEN.shin)), dir(pose.lThigh ?? 0, LEN.thigh));
  } else {
    hip = pose.hip ?? [100, 100];
  }

  const torsoV = dir(pose.torso, LEN.torso);
  const neck = add(hip, torsoV);
  const shoulderMid = add(hip, dir(pose.torso, LEN.torso - SHOULDER_DROP + (pose.shrug ?? 0)));
  const head = add(neck, dir(pose.torso + (pose.head ?? 0), LEN.neck + LEN.headR));
  // Sideways offset (front view only), perpendicular to the spine.
  const perp: Pt = [-torsoV[1] / LEN.torso, torsoV[0] / LEN.torso];
  const side = (p: Pt, d: number): Pt => (front ? [p[0] + perp[0] * d, p[1] + perp[1] * d] : p);
  const elbowFlip = move.flipElbows ? -1 : 1;
  const kneeFlip = move.flipKnees ? -1 : 1;

  const limb = (s: 'l' | 'r'): Limb => {
    const left = s === 'l';
    const sign = left ? -1 : 1;
    // Arms
    const reach = pose.reach ?? 1;
    const shoulder = side(shoulderMid, sign * FRONT.shoulder);
    const handAt = left ? pose.lHand : pose.rHand;
    let elbow: Pt;
    let hand: Pt;
    if (handAt) {
      // Side view: elbows bend back. Front view: elbows point outward.
      [elbow, hand] = reachFor(shoulder, handAt, LEN.upper * reach, LEN.fore * reach, (front ? sign : 1) * elbowFlip);
    } else {
      elbow = add(shoulder, dir((left ? pose.lUpper : pose.rUpper) ?? 0, LEN.upper * reach));
      hand = add(elbow, dir((left ? pose.lFore : pose.rFore) ?? 0, LEN.fore * reach));
    }
    // Legs
    const legReach = pose.legReach ?? 1;
    const h = side(hip, sign * FRONT.hip);
    const footAt = left ? pose.lFoot : pose.rFoot;
    let knee: Pt;
    let ankle: Pt;
    if (footAt) {
      // Side view: knees bend forward. Front view: knees point outward.
      [knee, ankle] = reachFor(h, footAt, LEN.thigh * legReach, LEN.shin * legReach, (front ? -sign : -1) * kneeFlip);
    } else {
      knee = add(h, dir((left ? pose.lThigh : pose.rThigh) ?? 0, LEN.thigh * legReach));
      ankle = add(knee, dir((left ? pose.lShin : pose.rShin) ?? 0, LEN.shin * legReach));
    }
    let toe: Pt;
    if (front) {
      toe = add(ankle, [sign * 7, 2]);
    } else {
      const shin = angleOf(knee, ankle);
      let foot: number;
      if (pose.toes !== undefined) {
        foot = 90 - pose.toes;
      } else {
        // Feet on the floor sit flat; feet in the air (or a shin far from upright) follow the shin.
        const onFloor = clamp(1 - (ANKLE_Y - ankle[1]) / 10, 0, 1);
        const upright = clamp((55 - Math.abs(shin)) / 15, 0, 1);
        const w = onFloor * upright;
        foot = (shin + 90) * (1 - w) + 90 * w;
      }
      toe = add(ankle, dir(foot, LEN.foot));
      // Never let the toes poke through the floor: tip the foot up until it rests on it.
      if (toe[1] > TOE_FLOOR && ankle[1] <= TOE_FLOOR) {
        const tilt = (Math.acos(clamp((TOE_FLOOR - ankle[1]) / LEN.foot, -1, 1)) * 180) / Math.PI;
        toe = add(ankle, dir(Math.sin(rad(foot)) < 0 ? -tilt : tilt, LEN.foot));
      }
    }
    return { shoulder, elbow, hand, hip: h, knee, ankle, toe };
  };

  return { head, neck, hip, shoulderMid, l: limb('l'), r: limb('r') };
}

const ease = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const POINT_KEYS = ['hip', 'lHand', 'rHand', 'lFoot', 'rFoot'] as const;

/** The pose at `seconds` into the loop, eased between key poses. */
export function poseAt(move: FigureMove, seconds: number): Pose {
  const keys = move.cycle ? move.poses : [...move.poses, ...move.poses.slice(1, -1).reverse()];
  if (keys.length === 1) return keys[0];
  const t = ((seconds % move.seconds) + move.seconds) % move.seconds / move.seconds;
  const span = t * keys.length;
  const i = Math.floor(span);
  const a = keys[i % keys.length];
  const b = keys[(i + 1) % keys.length];
  const k = ease(span - i);
  const out = { ...a } as Record<string, unknown>;
  for (const key of Object.keys(a) as (keyof Pose)[]) {
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'number') out[key] = lerp(av, typeof bv === 'number' ? bv : av, k);
  }
  for (const key of POINT_KEYS) {
    const ap = a[key];
    const bp = b[key] ?? ap;
    if (ap && bp) out[key] = [lerp(ap[0], bp[0], k), lerp(ap[1], bp[1], k)];
  }
  return out as Pose;
}
