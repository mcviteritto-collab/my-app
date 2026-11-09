import { GROUND_Y, dir, poseAt, skeleton, type FigureMove, type Prop, type Pt, type Skeleton } from '@/lib/figure';

/** A flat list of shapes, so the app (react-native-svg) and test snapshots draw the exact same thing. */
export type Shape =
  | { t: 'line'; a: Pt; b: Pt; color: string; width: number }
  | { t: 'circle'; at: Pt; r: number; color: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; color: string }
  | { t: 'path'; d: string; color: string; width: number }
  | { t: 'ellipse'; at: Pt; rx: number; ry: number; color: string };

export type FigurePalette = { accent: string; floor: string };

/** Figure colors: lime shirt and shoes (our brand), light skin, grey shorts; far-side limbs darker for depth. */
const SKIN = '#F2F2F2';
const SKIN_FAR = '#8C8C8C';
const SHORTS = '#6B6B6B';
const SHORTS_FAR = '#454545';
const SHOE_FAR = '#7E9A22';
/** Equipment greys, kept quieter than the figure. */
const PAD = '#3D3D3D';
const METAL = '#5E5E5E';
const WEIGHT = '#A9A9A9';
const WEIGHT_FAR = '#5F5F5F';
const CABLE = '#8F8F8F';

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const n = (x: number) => Math.round(x * 10) / 10;

/** Everything to draw for `move` at `seconds` into its loop. */
export function drawFigure(move: FigureMove, seconds: number, palette: FigurePalette): Shape[] {
  const pose = poseAt(move, seconds);
  const s = skeleton(move, pose);
  const front = move.view === 'front';
  const props = move.props ?? [];
  const out: Shape[] = [];
  const line = (a: Pt, b: Pt, color: string, width: number) => out.push({ t: 'line', a, b, color, width });

  out.push({ t: 'line', a: [12, GROUND_Y + 3], b: [188, GROUND_Y + 3], color: palette.floor, width: 2 });
  out.push({ t: 'ellipse', at: [s.hip[0], GROUND_Y + 3], rx: front ? 34 : 44, ry: 4, color: 'rgba(198,244,50,0.10)' });

  // Scenery sits behind the figure.
  const phase = (((seconds % move.seconds) + move.seconds) % move.seconds) / move.seconds;
  for (const p of props) scenery(p, s, phase, line, out);

  const held = (side: 'l' | 'r', far: boolean) => {
    for (const p of props) heldProp(p, side, far, s, front, line, out);
  };
  const leg = (side: 'l' | 'r', far: boolean) => {
    const j = s[side];
    line(j.hip, j.knee, far ? SHORTS_FAR : SHORTS, 13);
    line(j.knee, j.ankle, far ? SKIN_FAR : SKIN, 11);
    line(j.ankle, j.toe, far ? SHOE_FAR : palette.accent, 7);
  };
  const arm = (side: 'l' | 'r', far: boolean) => {
    const j = s[side];
    line(j.shoulder, j.elbow, far ? SKIN_FAR : SKIN, 9);
    line(j.elbow, j.hand, far ? SKIN_FAR : SKIN, 8);
  };
  const torso = (width: number) => {
    const arch = pose.arch ?? 0;
    if (!arch) return line(s.hip, s.neck, palette.accent, width);
    const bend = dir(pose.torso - 90, arch * 2);
    const c = mid(s.hip, s.neck);
    out.push({
      t: 'path',
      d: `M${n(s.hip[0])} ${n(s.hip[1])} Q${n(c[0] + bend[0])} ${n(c[1] + bend[1])} ${n(s.neck[0])} ${n(s.neck[1])}`,
      color: palette.accent,
      width,
    });
  };
  const head = () => out.push({ t: 'circle', at: s.head, r: 11, color: SKIN });

  if (front) {
    leg('l', false);
    leg('r', false);
    line(s.l.hip, s.r.hip, SHORTS, 14);
    torso(26);
    line(s.l.shoulder, s.r.shoulder, palette.accent, 12);
    head();
    arm('l', false);
    arm('r', false);
    held('l', false);
    held('r', false);
    for (const p of props) if (p.kind === 'barbell' || p.kind === 'plate') bothHands(p, s, true, line, out);
  } else {
    held('r', true);
    arm('r', true);
    leg('r', true);
    torso(18);
    head();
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
