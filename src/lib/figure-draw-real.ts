import { GROUND_Y, dir, poseAt, skeleton, type FigureMove, type Prop, type Pt, type Skeleton } from '@/lib/figure';

/** A flat list of shapes, so the app (react-native-svg) and test snapshots draw the exact same thing. */
export type Shape =
  | { t: 'line'; a: Pt; b: Pt; color: string; width: number }
  | { t: 'circle'; at: Pt; r: number; color: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; color: string }
  | { t: 'path'; d: string; color: string; width: number }
  | { t: 'ellipse'; at: Pt; rx: number; ry: number; color: string; rotate?: number; grad?: Grad }
  /** A filled outline (body parts), optionally shaded light → base → shadow from a to b. */
  | { t: 'poly'; d: string; color: string; grad?: Grad };

/** A straight shading ramp in drawing space: light at `a`, the base colour in the middle, shadow at `b`. */
export type Grad = { a: Pt; b: Pt; stops: [string, string, string] };

export type FigurePalette = { accent: string; floor: string };

/**
 * "Real" trainer: an athletic body built from filled, tapered muscle shapes with light and
 * shadow, instead of round lines. Same skeleton and poses as before, so every move still works.
 */
export type BodyLook = { skin: [string, string, string, string]; hair: string };
/** base, highlight, shadow, far-side. */
export const LOOKS: Record<string, BodyLook> = {
  medium: { skin: ['#C68B63', '#E3B28C', '#8F5B3D', '#7A5039'], hair: '#241914' },
  light: { skin: ['#E8C1A0', '#F7DCC4', '#B98D6E', '#9A7760'], hair: '#5A3D28' },
  deep: { skin: ['#7B4B2E', '#9E6A48', '#4F2E1B', '#4A2C1A'], hair: '#151010' },
};

const SHIRT_FAR = '#7E9A22';
const SHORTS = '#34343B';
const SHORTS_FAR = '#24242A';
const SHOE = '#EDEDED';
const SHOE_FAR = '#8E8E8E';
const SOLE_FAR = '#5F7419';
/** Equipment greys, kept quieter than the figure. */
const PAD = '#3D3D3D';
const METAL = '#5E5E5E';
const WEIGHT = '#A9A9A9';
const WEIGHT_FAR = '#5F5F5F';
const CABLE = '#8F8F8F';
/** Light comes from the upper right. */
const LIGHT: Pt = [0.45, -0.89];

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const n = (x: number) => Math.round(x * 10) / 10;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const perp = (v: Pt): Pt => [-v[1], v[0]];
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Mix a #rrggbb colour toward white (k > 0) or black (k < 0). */
function tint(hex: string, k: number): string {
  const v = parseInt(hex.slice(1), 16);
  const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)));
  return '#' + ch.map((c) => c.toString(16).padStart(2, '0')).join('');
}

/** Rounded shading across a body part from a to b of half width w: lit edge, base, shadow edge. */
function roundGrad(a: Pt, b: Pt, w: number, base: string, hi = 0.28, lo = -0.38): Grad {
  const c = mid(a, b);
  const nv = perp(unit(a, b));
  const sgn = Math.sign(dot(nv, LIGHT)) || 1;
  return {
    a: [c[0] + nv[0] * w * sgn, c[1] + nv[1] * w * sgn],
    b: [c[0] - nv[0] * w * sgn, c[1] - nv[1] * w * sgn],
    stops: [tint(base, hi), base, tint(base, lo)],
  };
}
/** Same for a round part (head, joints): lit toward the light. */
function ballGrad(c: Pt, r: number, base: string, hi = 0.25, lo = -0.4): Grad {
  return { a: [c[0] + LIGHT[0] * r, c[1] + LIGHT[1] * r], b: [c[0] - LIGHT[0] * r, c[1] - LIGHT[1] * r], stops: [tint(base, hi), base, tint(base, lo)] };
}

/** [t along a→b, half width on the n side, half width on the other side]. */
type Profile = [number, number, number][];

/** A smooth closed outline around the bone a→b, with round ends. */
function limbPath(a: Pt, b: Pt, profile: Profile, bend: (t: number) => number = () => 0): string {
  const v = unit(a, b);
  const nv = perp(v);
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (const [t, wl, wr] of profile) {
    const c = lerpPt(a, b, t);
    const o = bend(t);
    left.push([c[0] + nv[0] * (wl + o), c[1] + nv[1] * (wl + o)]);
    right.push([c[0] - nv[0] * (wr - o), c[1] - nv[1] * (wr - o)]);
  }
  // Round caps: a few points around each end.
  const cap = (c: Pt, r: number, from: Pt, out: number): Pt[] => {
    const pts: Pt[] = [];
    for (const k of [0.25, 0.5, 0.75]) {
      const ang = Math.PI * k;
      const x = Math.cos(ang);
      const y = Math.sin(ang);
      pts.push([c[0] + (from[0] * x + v[0] * out * y) * r, c[1] + (from[1] * x + v[1] * out * y) * r]);
    }
    return pts;
  };
  const p0 = profile[0];
  const pN = profile[profile.length - 1];
  const endR = (pN[1] + pN[2]) / 2;
  const startR = (p0[1] + p0[2]) / 2;
  const endC = lerpPt(a, b, pN[0]);
  const startC = lerpPt(a, b, p0[0]);
  const ring: Pt[] = [
    ...left,
    ...cap(endC, endR, nv, 1),
    ...right.reverse(),
    ...cap(startC, startR, [-nv[0], -nv[1]], -1),
  ];
  return smooth(ring);
}

/** Closed smooth curve through the midpoints of a ring of points. */
function smooth(pts: Pt[]): string {
  const m = (i: number) => mid(pts[i % pts.length], pts[(i + 1) % pts.length]);
  let d = `M${n(m(0)[0])} ${n(m(0)[1])}`;
  for (let i = 1; i <= pts.length; i++) {
    const p = pts[i % pts.length];
    const q = m(i);
    d += ` Q${n(p[0])} ${n(p[1])} ${n(q[0])} ${n(q[1])}`;
  }
  return d + 'Z';
}

/**
 * Which side of a bone the muscle belly sits on (+1 = the perp side): the inside of a bent
 * joint (biceps, calves, hamstrings), or behind the body when the limb is straight.
 */
function bellySide(root: Pt, joint: Pt, end: Pt, a: Pt, b: Pt, behind: Pt, inside: boolean): number {
  const nv = perp(unit(a, b));
  const toLine: Pt = [mid(root, end)[0] - joint[0], mid(root, end)[1] - joint[1]];
  const bent = Math.hypot(toLine[0], toLine[1]);
  const w = clamp(bent / 5, 0, 1);
  const bentSide = Math.sign(dot(nv, toLine)) * (inside ? 1 : -1) || 1;
  const straightSide = Math.sign(dot(nv, behind)) || 1;
  return clamp(w * bentSide + (1 - w) * straightSide, -1, 1);
}

/** Muscle profile with an extra belly on one side (side −1…+1). */
function belly(base: [number, number][], peakT: number, extra: number, side: number, spread = 0.35): Profile {
  return base.map(([t, w]) => {
    const e = extra * Math.max(0, 1 - Math.abs(t - peakT) / spread);
    return [t, w + e * Math.max(0, side), w + e * Math.max(0, -side)];
  });
}

/** Everything to draw for `move` at `seconds` into its loop. */
export function drawFigure(move: FigureMove, seconds: number, palette: FigurePalette, look: BodyLook = LOOKS.medium): Shape[] {
  const pose = poseAt(move, seconds);
  const s = skeleton(move, pose);
  const front = move.view === 'front';
  const props = move.props ?? [];
  const out: Shape[] = [];
  const line = (a: Pt, b: Pt, color: string, width: number) => out.push({ t: 'line', a, b, color, width });
  const poly = (d: string, color: string, grad?: Grad) => out.push({ t: 'poly', d, color, grad });
  const [SKIN, , , SKIN_FAR] = look.skin;
  /** The way the chest faces. */
  const facing = dir(pose.torso - 90, 1);
  const behind: Pt = [-facing[0], -facing[1]];

  out.push({ t: 'line', a: [12, GROUND_Y + 3], b: [188, GROUND_Y + 3], color: palette.floor, width: 2 });
  out.push({ t: 'ellipse', at: [s.hip[0], GROUND_Y + 3], rx: front ? 34 : 44, ry: 4, color: 'rgba(0,0,0,0.35)' });
  out.push({ t: 'ellipse', at: [s.hip[0], GROUND_Y + 3], rx: front ? 26 : 34, ry: 2.5, color: 'rgba(198,244,50,0.10)' });

  const phase = (((seconds % move.seconds) + move.seconds) % move.seconds) / move.seconds;
  for (const p of props) scenery(p, s, phase, line, out);

  /** A thin bright edge on the lit side of a part, like gym lighting. */
  const rim = (a: Pt, b: Pt, w: number, t0: number, t1: number) => {
    const nv = perp(unit(a, b));
    const sgn = Math.sign(dot(nv, LIGHT)) || 1;
    const o: Pt = [nv[0] * w * 0.72 * sgn, nv[1] * w * 0.72 * sgn];
    const p = lerpPt(a, b, t0);
    const q = lerpPt(a, b, t1);
    line([p[0] + o[0], p[1] + o[1]], [q[0] + o[0], q[1] + o[1]], 'rgba(255,240,225,0.28)', 0.9);
  };
  const held = (side: 'l' | 'r', far: boolean) => {
    for (const p of props) heldProp(p, side, far, s, front, line, out);
  };

  const shoe = (side: 'l' | 'r', far: boolean) => {
    const j = s[side];
    const v = unit(j.ankle, j.toe);
    const nv = perp(v);
    // The sole is on the side away from the knee.
    const sole = -Math.sign(dot(nv, [j.knee[0] - j.ankle[0], j.knee[1] - j.ankle[1]])) || 1;
    const heel: Pt = [j.ankle[0] - v[0] * 3.5, j.ankle[1] - v[1] * 3.5];
    const tip: Pt = [j.toe[0] + v[0] * 2, j.toe[1] + v[1] * 2];
    const up = (p: Pt, k: number): Pt => [p[0] - nv[0] * sole * k, p[1] - nv[1] * sole * k];
    const dn = (p: Pt, k: number): Pt => [p[0] + nv[0] * sole * k, p[1] + nv[1] * sole * k];
    if (front) {
      poly(limbPath(j.ankle, j.toe, [[0, 4.5, 4.5], [0.6, 4.8, 4.8], [1, 3.8, 3.8]]), far ? SHOE_FAR : SHOE);
      line(dn(j.ankle, 3.6), dn(j.toe, 3.2), far ? SOLE_FAR : palette.accent, 2.4);
      return;
    }
    poly(smooth([dn(heel, 3.2), up(heel, 4.2), up(lerpPt(heel, tip, 0.45), 5.2), up(tip, 2), dn(tip, 3.2), dn(lerpPt(heel, tip, 0.5), 3.4)]), far ? SHOE_FAR : SHOE);
    line(dn(heel, 3), dn(tip, 2.6), far ? SOLE_FAR : palette.accent, 2.6);
  };

  const leg = (side: 'l' | 'r', far: boolean) => {
    const j = s[side];
    const skin = far ? SKIN_FAR : SKIN;
    // Calf behind the shin, quads in front of the thigh.
    const calf = front ? 0 : bellySide(j.hip, j.knee, j.ankle, j.knee, j.ankle, behind, true);
    const quad = front ? 0 : bellySide(j.hip, j.knee, j.ankle, j.hip, j.knee, behind, false);
    const fw = front ? 0.9 : 0;
    poly(limbPath(j.knee, j.ankle, belly([[0, 4.6 + fw], [0.2, 5 + fw], [0.45, 4.2 + fw], [0.8, 3.1], [1, 3]], 0.25, 2, calf)), skin, roundGrad(j.knee, j.ankle, 5.5, skin));
    if (!far) rim(j.knee, j.ankle, 4.6, 0.12, 0.8);
    poly(limbPath(j.hip, j.knee, belly([[0, 7.4], [0.35, 7.2], [0.75, 5.6], [1, 4.8]], 0.4, 1.4, quad)), skin, roundGrad(j.hip, j.knee, 7.5, skin));
    // Knee cap
    out.push({ t: 'ellipse', at: j.knee, rx: 4.4, ry: 4.4, color: skin, grad: roundGrad(j.hip, j.ankle, 5.5, skin) });
    // Shorts over the top two-thirds of the thigh.
    const sh = far ? SHORTS_FAR : SHORTS;
    poly(limbPath(j.hip, lerpPt(j.hip, j.knee, 0.68), [[0, 8.2, 8.2], [0.6, 7.8, 7.8], [1, 7.2, 7.2]]), sh, roundGrad(j.hip, j.knee, 8.2, sh, 0.22, -0.45));
    shoe(side, far);
  };

  const arm = (side: 'l' | 'r', far: boolean) => {
    const j = s[side];
    const skin = far ? SKIN_FAR : SKIN;
    const bi = front ? 0 : bellySide(j.shoulder, j.elbow, j.hand, j.shoulder, j.elbow, facing, true);
    const fore = front ? 0 : bellySide(j.shoulder, j.elbow, j.hand, j.elbow, j.hand, facing, true);
    poly(limbPath(j.elbow, j.hand, belly([[0, 3.9], [0.25, 4.2], [0.7, 3.1], [1, 2.7]], 0.25, 1, fore)), skin, roundGrad(j.elbow, j.hand, 4.4, skin));
    // Hand, a little past the wrist.
    const v = unit(j.elbow, j.hand);
    out.push({ t: 'ellipse', at: [j.hand[0] + v[0] * 2.2, j.hand[1] + v[1] * 2.2], rx: 3.3, ry: 3.3, color: skin, grad: ballGrad(j.hand, 3.3, skin) });
    poly(limbPath(j.shoulder, j.elbow, belly([[0, 5.6], [0.35, 5.1], [0.8, 3.9], [1, 3.7]], 0.45, 1.5, bi)), skin, roundGrad(j.shoulder, j.elbow, 5.8, skin));
    if (!far) rim(j.shoulder, j.elbow, 4.6, 0.4, 0.85);
    if (!far) rim(j.elbow, j.hand, 3.6, 0.12, 0.75);
    out.push({ t: 'ellipse', at: j.elbow, rx: 3.5, ry: 3.5, color: skin, grad: roundGrad(j.shoulder, j.hand, 4.6, skin) });
    // Short sleeve and shoulder.
    const tee = far ? SHIRT_FAR : palette.accent;
    poly(limbPath(j.shoulder, lerpPt(j.shoulder, j.elbow, 0.38), [[0, 7, 7], [1, 5.9, 5.9]]), tee, roundGrad(j.shoulder, j.elbow, 7, tee, 0.3, -0.35));
  };

  const neck = () => {
    const neckBase = lerpPt(s.shoulderMid, s.neck, 0.2);
    const headDir = unit(s.neck, s.head);
    const chin: Pt = [s.head[0] - headDir[0] * 7, s.head[1] - headDir[1] * 7];
    poly(limbPath(neckBase, chin, [[0, 4.8, 4.8], [1, 4, 4]]), SKIN, roundGrad(neckBase, chin, 4.8, SKIN, 0.15, -0.45));
  };
  const neckAndHead = () => {
    const headDir = unit(s.neck, s.head);
    const tilt = (Math.atan2(headDir[1], headDir[0]) * 180) / Math.PI + 90;
    const fx = dir(pose.torso + (pose.head ?? 0) - 90, 1); // way the face looks
    // Hair first, the face sits forward of it so the hair shows on the back and top.
    out.push({ t: 'ellipse', at: s.head, rx: 9, ry: 10.4, color: look.hair, rotate: tilt, grad: ballGrad(s.head, 10.4, look.hair, 0.25, -0.2) });
    if (front) {
      const side = perp(headDir);
      const at = (u: number, k: number): Pt => [s.head[0] + headDir[0] * u + side[0] * k, s.head[1] + headDir[1] * u + side[1] * k];
      for (const k of [-1, 1]) out.push({ t: 'ellipse', at: at(-1.5, 8.6 * k), rx: 1.8, ry: 2.8, color: SKIN, rotate: tilt });
      out.push({ t: 'ellipse', at: at(-2.4, 0), rx: 8.2, ry: 8.8, color: SKIN, rotate: tilt, grad: ballGrad(s.head, 9, SKIN) });
      // Brows, eyes, nose and mouth.
      for (const k of [-1, 1]) {
        out.push({ t: 'circle', at: at(-0.6, 3.2 * k), r: 1, color: '#1A1210' });
        line(at(1.6, 1.6 * k), at(1.9, 4.6 * k), look.hair, 1);
      }
      line(at(-1.2, 0), at(-4, 0.4), 'rgba(60,30,15,0.35)', 1.4);
      line(at(-6.4, -1.8), at(-6.4, 1.8), 'rgba(60,25,15,0.55)', 0.9);
      return;
    }
    const face: Pt = [s.head[0] + fx[0] * 2.4 - headDir[0] * 1.6, s.head[1] + fx[1] * 2.4 - headDir[1] * 1.6];
    out.push({ t: 'ellipse', at: face, rx: 8.1, ry: 9.3, color: SKIN, rotate: tilt, grad: ballGrad(face, 9.3, SKIN) });
    // Nose, jaw and ear give the head a direction.
    out.push({ t: 'circle', at: [s.head[0] + fx[0] * 9.6 - headDir[0] * 0.5, s.head[1] + fx[1] * 9.6 - headDir[1] * 0.5], r: 1.9, color: SKIN });
    out.push({ t: 'circle', at: [s.head[0] + fx[0] * 5.5 - headDir[0] * 6.8, s.head[1] + fx[1] * 5.5 - headDir[1] * 6.8], r: 3.6, color: SKIN });
    out.push({ t: 'ellipse', at: [s.head[0] - fx[0] * 1.5, s.head[1] - fx[1] * 1.5], rx: 1.7, ry: 2.6, color: 'rgba(60,30,15,0.45)', rotate: tilt });
    // Brow shadow and eye.
    out.push({ t: 'circle', at: [s.head[0] + fx[0] * 6.6 + headDir[0] * 1.2, s.head[1] + fx[1] * 6.6 + headDir[1] * 1.2], r: 1, color: '#1A1210' });
  };

  const torso = () => {
    const arch = pose.arch ?? 0;
    const bend = (t: number) => arch * Math.sin(Math.PI * t);
    if (front) {
      // Shorts waist, then a V-shaped shirt.
      poly(limbPath(s.hip, lerpPt(s.hip, s.neck, 0.3), [[0, 11.5, 11.5], [1, 10.5, 10.5]]), SHORTS, roundGrad(s.hip, s.neck, 12, SHORTS, 0.22, -0.45));
      poly(limbPath(lerpPt(s.hip, s.neck, 0.12), s.neck, [[0, 11, 11], [0.3, 10.4, 10.4], [0.65, 13.5, 13.5], [0.85, 15.5, 15.5], [1, 6, 6]]), palette.accent, roundGrad(s.hip, s.neck, 16, palette.accent, 0.3, -0.38));
      // Chest and abs lines.
      return;
    }
    // n side of hip→neck is the chest side.
    const shorts: Profile = [[0, 9.2, 10.4], [0.25, 8.8, 9.2]];
    poly(limbPath(s.hip, lerpPt(s.hip, s.neck, 0.26), shorts, (t) => bend(t * 0.26)), SHORTS, roundGrad(s.hip, s.neck, 10, SHORTS, 0.22, -0.45));
    const shirt: Profile = [[0, 9, 9], [0.25, 8.2, 8.4], [0.55, 10.2, 9.2], [0.75, 11.4, 10], [0.92, 8.2, 9.2], [1, 4.8, 5.2]];
    poly(limbPath(lerpPt(s.hip, s.neck, 0.18), s.neck, shirt, (t) => bend(0.18 + t * 0.82)), palette.accent, roundGrad(s.hip, s.neck, 11, palette.accent, 0.3, -0.4));
  };

  if (front) {
    leg('l', false);
    leg('r', false);
    neck();
    torso();
    neckAndHead();
    arm('l', false);
    arm('r', false);
    held('l', false);
    held('r', false);
    for (const p of props) if (p.kind === 'barbell' || p.kind === 'plate') bothHands(p, s, true, line, out);
  } else {
    held('r', true);
    arm('r', true);
    leg('r', true);
    neck();
    torso();
    neckAndHead();
    for (const p of props) if (p.kind === 'barbell' || p.kind === 'plate') bothHands(p, s, false, line, out);
    leg('l', false);
    arm('l', false);
    held('l', false);
  }
  for (const p of props) overlay(p, s, line, out);
  return out;
}

type LineFn = (a: Pt, b: Pt, color: string, width: number) => void;

function scenery(p: Prop, s: Skeleton, phase: number, line: LineFn, out: Shape[]) {
  const floor = GROUND_Y + 2;
  switch (p.kind) {
    case 'bench': {
      const [x1, x2] = p.x;
      line([x1 + 8, p.y], [x1 + 8, floor], METAL, 4);
      line([x2 - 8, p.y], [x2 - 8, floor], METAL, 4);
      out.push({ t: 'rect', x: x1, y: p.y, w: x2 - x1, h: 7, color: PAD });
      break;
    }
    case 'seat': {
      const len = p.length ?? 30;
      line([p.seat[0] + len / 2, p.seat[1]], [p.seat[0] + len / 2, floor], METAL, 4);
      line(p.seat, p.back, PAD, 8);
      line(p.seat, [p.seat[0] + len, p.seat[1]], PAD, 8);
      break;
    }
    case 'box':
      out.push({ t: 'rect', x: p.x[0], y: p.y, w: p.x[1] - p.x[0], h: floor - p.y, color: PAD });
      break;
    case 'wall':
      out.push({ t: 'rect', x: p.x, y: -14, w: 200 - p.x, h: floor + 14, color: PAD });
      break;
    case 'bar':
      line([p.x[1], p.y], [p.x[1], floor], METAL, 4);
      line([p.x[0], p.y], [p.x[1], p.y], WEIGHT, 4);
      break;
    case 'pad':
      line(p.a, p.b, PAD, 9);
      break;
    case 'treadmill':
      out.push({ t: 'rect', x: 28, y: GROUND_Y - 1, w: 140, h: 6, color: PAD });
      line([164, GROUND_Y - 1], [176, 96], METAL, 4);
      line([176, 96], [150, 100], METAL, 4);
      break;
    case 'cable': {
      const tower = p.tower ?? p.from[0];
      line([tower, -12], [tower, floor], METAL, 6);
      if (tower !== p.from[0]) line([tower, p.from[1]], p.from, METAL, 4);
      const hands = p.hand ? [s[p.hand].hand] : [s.l.hand, s.r.hand];
      for (const h of hands) line(p.from, h, CABLE, 1.5);
      out.push({ t: 'circle', at: p.from, r: 3.5, color: WEIGHT });
      break;
    }
    case 'rope': {
      // The rope swings under the feet and over the head once per rep.
      const a = s.l.hand;
      const b = s.r.hand;
      const m = mid(a, b);
      const c = Math.cos(phase * 2 * Math.PI);
      // Bottom of the swing just under the feet, top just over the head.
      const reach = c > 0 ? GROUND_Y + 4 - m[1] : m[1] - (s.head[1] - 18);
      const cy = m[1] + c * reach * 2;
      out.push({ t: 'path', d: `M${n(a[0])} ${n(a[1])} Q${n(m[0])} ${n(cy)} ${n(b[0])} ${n(b[1])}`, color: CABLE, width: 1.5 });
      break;
    }
    default:
      break;
  }
}

function heldProp(p: Prop, side: 'l' | 'r', far: boolean, s: Skeleton, front: boolean, line: LineFn, out: Shape[]) {
  if (p.kind !== 'dumbbell' && p.kind !== 'kettlebell' && p.kind !== 'handle') return;
  if (p.hand && p.hand !== side) return;
  const h = s[side].hand;
  const color = far ? WEIGHT_FAR : WEIGHT;
  if (p.kind === 'handle') {
    out.push({ t: 'circle', at: h, r: 3, color });
  } else if (p.kind === 'kettlebell') {
    out.push({ t: 'circle', at: [h[0], h[1] + 7], r: 7, color });
  } else if (front) {
    line([h[0] - 7, h[1]], [h[0] + 7, h[1]], color, 3);
    out.push({ t: 'rect', x: h[0] - 10, y: h[1] - 5, w: 5, h: 10, color });
    out.push({ t: 'rect', x: h[0] + 5, y: h[1] - 5, w: 5, h: 10, color });
  } else {
    out.push({ t: 'circle', at: h, r: 6, color });
  }
}

function bothHands(p: Prop, s: Skeleton, front: boolean, line: LineFn, out: Shape[]) {
  const m = mid(s.l.hand, s.r.hand);
  if (p.kind === 'plate') {
    out.push({ t: 'circle', at: m, r: 11, color: WEIGHT });
    out.push({ t: 'circle', at: m, r: 3, color: PAD });
    return;
  }
  if (front) {
    const a: Pt = [Math.min(s.l.hand[0], s.r.hand[0]) - 22, m[1]];
    const b: Pt = [Math.max(s.l.hand[0], s.r.hand[0]) + 22, m[1]];
    line(a, b, WEIGHT, 3);
    out.push({ t: 'rect', x: a[0] - 4, y: m[1] - 12, w: 6, h: 24, color: WEIGHT });
    out.push({ t: 'rect', x: b[0] - 2, y: m[1] - 12, w: 6, h: 24, color: WEIGHT });
  } else {
    // Seen from the side, a barbell is the round plate on its near end.
    out.push({ t: 'circle', at: m, r: 12, color: WEIGHT });
    out.push({ t: 'circle', at: m, r: 3, color: PAD });
  }
}

/** Machine parts that sit in front of the legs. */
function overlay(p: Prop, s: Skeleton, line: LineFn, out: Shape[]) {
  if (p.kind === 'roller') {
    out.push({ t: 'circle', at: s.l.ankle, r: 6.5, color: PAD });
  } else if (p.kind === 'footplate') {
    const at = mid(s.l.toe, s.r.toe);
    const legDir = Math.atan2(at[0] - s.hip[0], at[1] - s.hip[1]);
    const px = Math.cos(legDir) * 20;
    const py = -Math.sin(legDir) * 20;
    line([at[0] - px, at[1] - py], [at[0] + px, at[1] + py], METAL, 6);
  }
}
