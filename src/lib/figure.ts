/**
 * Faith for Fitness "Motion" trainer: a simple 2D figure posed by joint angles and
 * animated between key poses. Pure math here; drawing lives in components/exercise-figure.tsx.
 *
 * Angles are in degrees, absolute (not relative to the parent bone), measured from
 * straight DOWN and turning toward the direction the figure faces (+x):
 *   0 = down · 90 = forward · 180 = up · -90 = backward
 * Side view faces right. In front view, "left" limbs are on the viewer's left.
 */
export type Pose = {
  /** Hip → neck. 180 = standing tall, 150 = leaning forward, 90 = lying face-forward. */
  torso: number;
  /** Head tilt relative to the torso line. */
  head?: number;
  lUpper: number;
  lFore: number;
  rUpper: number;
  rFore: number;
  lThigh: number;
  lShin: number;
  rThigh: number;
  rShin: number;
  /** Where the hips are, for moves anchored by the hips (like jumping jacks). */
  hip?: [number, number];
};

export type FigureMove = {
  view: 'side' | 'front';
  /** 'feet' keeps the near foot planted on the floor; 'hips' uses each pose's `hip`. */
  anchor: 'feet' | 'hips';
  /** Where the planted ankle sits (side view, anchor 'feet'). */
  ankleX?: number;
  /** Key poses for one rep; the animation plays them forward then back, smoothly. */
  poses: Pose[];
  /** Seconds for one full rep (there and back). */
  seconds: number;
};

export const GROUND_Y = 172;

const LEN = { torso: 50, neck: 6, headR: 11, upper: 27, fore: 26, thigh: 37, shin: 36, foot: 11 };
const SHOULDER_DROP = 5;
const FRONT = { shoulder: 13, hip: 7 };

export type Pt = [number, number];
export type Skeleton = {
  head: Pt;
  neck: Pt;
  hip: Pt;
  l: { shoulder: Pt; elbow: Pt; hand: Pt; hip: Pt; knee: Pt; ankle: Pt; toe: Pt };
  r: { shoulder: Pt; elbow: Pt; hand: Pt; hip: Pt; knee: Pt; ankle: Pt; toe: Pt };
};

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number, len: number): Pt => [Math.sin(rad(a)) * len, Math.cos(rad(a)) * len];
const add = (p: Pt, v: Pt): Pt => [p[0] + v[0], p[1] + v[1]];
const sub = (p: Pt, v: Pt): Pt => [p[0] - v[0], p[1] - v[1]];

/** Joint positions for one pose (forward kinematics). */
export function skeleton(move: FigureMove, pose: Pose): Skeleton {
  const front = move.view === 'front';
  let hip: Pt;
  if (move.anchor === 'feet') {
    const ankle: Pt = [move.ankleX ?? 100, GROUND_Y - 4];
    hip = sub(sub(ankle, dir(pose.lShin, LEN.shin)), dir(pose.lThigh, LEN.thigh));
  } else {
    hip = pose.hip ?? [100, 100];
  }

  const torsoV = dir(pose.torso, LEN.torso);
  const neck = add(hip, torsoV);
  const shoulderMid = add(hip, dir(pose.torso, LEN.torso - SHOULDER_DROP));
  const head = add(neck, dir(pose.torso + (pose.head ?? 0), LEN.neck + LEN.headR));
  // Sideways offset (front view only), perpendicular to the spine.
  const perp: Pt = [-torsoV[1] / LEN.torso, torsoV[0] / LEN.torso];
  const side = (p: Pt, d: number): Pt => (front ? [p[0] + perp[0] * d, p[1] + perp[1] * d] : p);

  const limb = (s: 'l' | 'r') => {
    const sign = s === 'l' ? -1 : 1;
    const shoulder = side(shoulderMid, sign * FRONT.shoulder);
    const elbow = add(shoulder, dir(s === 'l' ? pose.lUpper : pose.rUpper, LEN.upper));
    const hand = add(elbow, dir(s === 'l' ? pose.lFore : pose.rFore, LEN.fore));
    const h = side(hip, sign * FRONT.hip);
    const shinA = s === 'l' ? pose.lShin : pose.rShin;
    const knee = add(h, dir(s === 'l' ? pose.lThigh : pose.rThigh, LEN.thigh));
    const ankle = add(knee, dir(shinA, LEN.shin));
    // Side view: the foot sits at a right angle to the shin. Front view: a short stub outward.
    const toe = front ? add(ankle, [sign * 7, 2]) : add(ankle, dir(shinA + 90, LEN.foot));
    return { shoulder, elbow, hand, hip: h, knee, ankle, toe };
  };

  return { head, neck, hip, l: limb('l'), r: limb('r') };
}

const ease = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The pose at `seconds` into the loop: forward through the key poses, then back, eased. */
export function poseAt(move: FigureMove, seconds: number): Pose {
  const keys = [...move.poses, ...move.poses.slice(1, -1).reverse()];
  if (keys.length === 1) return keys[0];
  const t = ((seconds % move.seconds) + move.seconds) % move.seconds / move.seconds;
  const span = t * keys.length;
  const i = Math.floor(span);
  const a = keys[i % keys.length];
  const b = keys[(i + 1) % keys.length];
  const k = ease(span - i);
  const out = {} as Pose;
  for (const key of Object.keys(a) as (keyof Pose)[]) {
    if (key === 'hip') continue;
    (out[key] as number) = lerp(a[key] as number, (b[key] as number) ?? (a[key] as number), k);
  }
  if (a.hip && b.hip) out.hip = [lerp(a.hip[0], b.hip[0], k), lerp(a.hip[1], b.hip[1], k)];
  return out;
}
