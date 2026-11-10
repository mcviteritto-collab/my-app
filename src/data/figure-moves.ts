import type { FigureMove, Pose, Prop } from '@/lib/figure';

/**
 * Our own exercise animations ("Faith for Fitness Motion"). Each move is a few key poses;
 * the figure moves smoothly between them. See src/lib/figure.ts for how angles work
 * (0 = down, 90 = forward, 180 = up, -90 = backward). Points are in a 200×200 box, floor at y≈172.
 * Side view faces right. Lying moves put the head on the left.
 */

// ---------- Shared pieces ----------
const LEGS = { lThigh: 0, lShin: 0, rThigh: 2, rShin: 0 };
const ARMS_DOWN = { lUpper: 3, lFore: 5, rUpper: 7, rFore: 9 };
const both = (upper: number, fore: number) => ({ lUpper: upper, lFore: fore, rUpper: upper + 3, rFore: fore + 3 });
const DUMBBELLS: Prop[] = [{ kind: 'dumbbell' }];
const BARBELL: Prop[] = [{ kind: 'barbell' }];
/** Same motion, different equipment. */
const withProps = (move: FigureMove, props: Prop[]): FigureMove => ({ ...move, props: [...(move.props ?? []), ...props] });

// Lying face-up on a flat bench (head left). Feet planted on the floor.
const BENCH: Prop = { kind: 'bench', x: [40, 150], y: 142 };
const ON_BENCH = { hip: [118, 134] as [number, number], torso: -90, lFoot: [160, 168] as [number, number], rFoot: [165, 168] as [number, number] };
// Lying face-up on the floor (head left), knees bent.
const ON_FLOOR = { hip: [118, 162] as [number, number], torso: -90, lFoot: [150, 168] as [number, number], rFoot: [154, 168] as [number, number] };
// Reclined on an incline bench (head up-left).
const INCLINE: Prop = { kind: 'seat', seat: [80, 141], back: [55, 93], length: 30 };
const ON_INCLINE = { hip: [88, 132] as [number, number], torso: -150, lFoot: [150, 168] as [number, number], rFoot: [154, 168] as [number, number] };
// Sitting upright on a seat.
const SEATED = { hip: [82, 132] as [number, number], torso: 182, lThigh: 90, lShin: 0, rThigh: 92, rShin: 2 };
const SEAT: Prop = { kind: 'seat', seat: [66, 141], back: [63, 84], length: 36 };
// Straight-arm plank (top of a push-up), hands under the shoulders.
const PLANK_TOP = { hip: [106, 132] as [number, number], torso: 115, lHand: [147, 166] as [number, number], rHand: [150, 166] as [number, number] };
const PLANK_LEGS = { lThigh: -65, lShin: -65, rThigh: -66, rShin: -66 };
// Hinged forward with soft knees (rows, kickbacks).
const HINGE = { lThigh: 30, lShin: -10, rThigh: 32, rShin: -10, torso: 122, head: 15 };

// ---------- Squats ----------
const squat: FigureMove = {
  view: 'side',
  anchor: 'feet',
  ankleX: 108,
  seconds: 3.2,
  poses: [
    { torso: 180, lUpper: 8, lFore: 12, rUpper: 14, rFore: 18, ...LEGS },
    { torso: 146, head: -12, lUpper: 82, lFore: 88, rUpper: 86, rFore: 92, lThigh: 84, lShin: -28, rThigh: 86, rShin: -28 },
  ],
};
const squatArms = (top: Partial<Pose>, bottom: Partial<Pose>): FigureMove => ({
  ...squat,
  poses: [
    { ...squat.poses[0], ...top },
    { ...squat.poses[1], ...bottom },
  ],
});

// ---------- Push-ups and planks ----------
const pushUp: FigureMove = {
  view: 'side',
  anchor: 'feet',
  ankleX: 40,
  ankleY: 163,
  seconds: 2.6,
  poses: [
    { torso: 115, ...PLANK_LEGS, lHand: [147, 166], rHand: [150, 166] },
    { torso: 104, head: 4, lThigh: -76, lShin: -76, rThigh: -77, rShin: -77, lHand: [147, 166], rHand: [150, 166] },
  ],
};

// ---------- Standing presses and raises (front view) ----------
const FRONT_STAND = { hip: [100, 95] as [number, number], torso: 180, lThigh: -5, lShin: -3, rThigh: 5, rShin: 3 };
const shoulderPress: FigureMove = {
  view: 'front',
  anchor: 'hips',
  seconds: 2.6,
  props: DUMBBELLS,
  poses: [
    { ...FRONT_STAND, lUpper: -100, lFore: -172, rUpper: 100, rFore: 172 },
    { ...FRONT_STAND, lUpper: -170, lFore: -176, rUpper: 170, rFore: 176 },
  ],
};

// ---------- Curls ----------
const curl: FigureMove = {
  view: 'side',
  anchor: 'feet',
  ankleX: 96,
  seconds: 2.4,
  props: DUMBBELLS,
  poses: [
    { torso: 180, ...LEGS, ...both(2, 4) },
    { torso: 180, ...LEGS, ...both(6, 150) },
  ],
};

// ---------- Bench presses ----------
const benchPress: FigureMove = {
  view: 'side',
  anchor: 'hips',
  seconds: 2.6,
  props: [BENCH, ...BARBELL],
  poses: [
    { ...ON_BENCH, lUpper: 178, lFore: 179, rUpper: 179, rFore: 180 },
    { ...ON_BENCH, lUpper: 55, lFore: 176, rUpper: 57, rFore: 177 },
  ],
};

// ---------- Rows ----------
const bentOverRow: FigureMove = {
  view: 'side',
  anchor: 'feet',
  ankleX: 104,
  seconds: 2.4,
  props: DUMBBELLS,
  poses: [
    { ...HINGE, ...both(0, 2) },
    { ...HINGE, lUpper: -60, lFore: 12, rUpper: -57, rFore: 15 },
  ],
};

// ---------- Walking and running ----------
const walk: FigureMove = {
  view: 'side',
  anchor: 'hips',
  seconds: 1.3,
  poses: [
    { hip: [100, 96], torso: 180, lThigh: 22, lShin: 8, rThigh: -18, rShin: -30, lUpper: -22, lFore: -10, rUpper: 22, rFore: 34 },
    { hip: [100, 96], torso: 180, rThigh: 22, rShin: 8, lThigh: -18, lShin: -30, rUpper: -22, rFore: -10, lUpper: 22, lFore: 34 },
  ],
};
const jog: FigureMove = {
  view: 'side',
  anchor: 'hips',
  seconds: 0.8,
  poses: [
    { hip: [100, 94], torso: 172, lThigh: 40, lShin: 2, rThigh: -25, rShin: -95, lUpper: -35, lFore: 50, rUpper: 35, rFore: 125 },
    { hip: [100, 94], torso: 172, rThigh: 40, rShin: 2, lThigh: -25, lShin: -95, rUpper: -35, rFore: 50, lUpper: 35, lFore: 125 },
  ],
};
const MARCH_L = { hip: [100, 95] as [number, number], torso: 180, lThigh: 75, lShin: 0, rThigh: 0, rShin: 0, lUpper: -20, lFore: -5, rUpper: 30, rFore: 70 };
const MARCH_R = { hip: [100, 95] as [number, number], torso: 180, rThigh: 75, rShin: 0, lThigh: 0, lShin: 0, rUpper: -20, rFore: -5, lUpper: 30, lFore: 70 };
const MARCH_MID = { hip: [100, 95] as [number, number], torso: 180, ...LEGS, lUpper: 5, lFore: 30, rUpper: 5, rFore: 30 };
const march: FigureMove = { view: 'side', anchor: 'hips', seconds: 1.6, cycle: true, poses: [MARCH_L, MARCH_MID, MARCH_R, MARCH_MID] };

// ---------- Lunges ----------
const lunge: FigureMove = {
  view: 'side',
  anchor: 'feet',
  ankleX: 128,
  seconds: 3,
  poses: [
    { torso: 180, lThigh: 0, lShin: 0, rThigh: 0, rShin: 0, ...ARMS_DOWN },
    { torso: 178, lThigh: 85, lShin: -3, rThigh: -22, rShin: -88, ...ARMS_DOWN },
  ],
};

export const FIGURE_MOVES = {
  // ===== Legs =====
  'bodyweight-squat': squat,
  'chair-squat': { ...squat, props: [{ kind: 'seat', seat: [60, 141], back: [58, 98], length: 36 }] },
  'dumbbell-squat': withProps(squatArms(both(0, 2), both(-2, 0)), DUMBBELLS),
  'goblet-squat': withProps(
    squatArms({ lUpper: 22, lFore: 160, rUpper: 24, rFore: 162 }, { lUpper: 50, lFore: 150, rUpper: 52, rFore: 152 }),
    [{ kind: 'kettlebell', hand: 'l' }]
  ),
  'barbell-squat': withProps(
    squatArms({ lUpper: -40, lFore: 175, rUpper: -38, rFore: 177 }, { lUpper: -74, lFore: 141, rUpper: -72, rFore: 143 }),
    BARBELL
  ),
  'jump-squat': {
    view: 'side',
    anchor: 'hips',
    seconds: 1.8,
    poses: [
      { hip: [88, 132], torso: 146, head: -12, lThigh: 84, lShin: -28, rThigh: 86, rShin: -28, ...both(-30, -15) },
      { hip: [108, 95], torso: 180, ...LEGS, ...both(140, 150) },
      { hip: [108, 84], torso: 180, ...LEGS, toes: 35, ...both(150, 160) },
    ],
  },
  lunge,
  'dumbbell-lunge': withProps(lunge, DUMBBELLS),
  'split-squat': {
    view: 'side',
    anchor: 'feet',
    ankleX: 126,
    seconds: 3,
    poses: [
      { torso: 180, lThigh: 38, lShin: -8, rFoot: [70, 168], ...ARMS_DOWN },
      { torso: 178, lThigh: 85, lShin: -3, rFoot: [70, 168], ...ARMS_DOWN },
    ],
  },
  'bulgarian-split-squat': {
    view: 'side',
    anchor: 'feet',
    ankleX: 128,
    seconds: 3,
    props: [{ kind: 'bench', x: [14, 62], y: 140 }, ...DUMBBELLS],
    poses: [
      { torso: 180, lThigh: 32, lShin: -6, rFoot: [52, 132], toes: 160, ...ARMS_DOWN },
      { torso: 176, lThigh: 86, lShin: -6, rFoot: [52, 132], toes: 160, ...ARMS_DOWN },
    ],
  },
  'step-up': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.8,
    props: [{ kind: 'box', x: [112, 168], y: 138 }],
    poses: [
      { hip: [100, 104], torso: 172, lFoot: [130, 134], rFoot: [94, 168], ...both(10, 20) },
      { hip: [126, 64], torso: 178, lFoot: [130, 134], rFoot: [120, 118], ...both(4, 8) },
    ],
  },
  'box-jump': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [{ kind: 'box', x: [118, 176], y: 132 }],
    poses: [
      { hip: [62, 130], torso: 140, lFoot: [80, 168], rFoot: [84, 168], ...both(-40, -30) },
      { hip: [98, 84], torso: 165, lFoot: [112, 128], rFoot: [116, 130], toes: 30, ...both(130, 140) },
      { hip: [128, 94], torso: 150, lFoot: [144, 128], rFoot: [148, 128], toes: 0, ...both(40, 60) },
    ],
  },
  'leg-press': {
    view: 'side',
    anchor: 'hips',
    seconds: 3,
    props: [
      { kind: 'pad', a: [120, 130], b: [178, 72] },
      { kind: 'seat', seat: [67, 148], back: [42, 104], length: 26 },
      { kind: 'footplate' },
    ],
    poses: [
      { hip: [75, 140], torso: 210, lFoot: [124, 98], rFoot: [127, 101], lUpper: 60, lFore: 40, rUpper: 62, rFore: 42 },
      { hip: [75, 140], torso: 210, lFoot: [106, 114], rFoot: [109, 117], lUpper: 60, lFore: 40, rUpper: 62, rFore: 42 },
    ],
  },
  'leg-extension': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [{ kind: 'seat', seat: [62, 141], back: [60, 86], length: 38 }, { kind: 'roller' }],
    poses: [
      { hip: [80, 132], torso: 182, lThigh: 90, lShin: 2, rThigh: 92, rShin: 4, ...both(0, 20) },
      { hip: [80, 132], torso: 182, lThigh: 90, lShin: 84, rThigh: 92, rShin: 86, ...both(0, 20) },
    ],
  },
  'leg-curl': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [{ kind: 'bench', x: [30, 140], y: 146 }, { kind: 'roller' }],
    poses: [
      { hip: [95, 137], torso: 90, head: 10, lThigh: -90, lShin: -90, rThigh: -91, rShin: -91, ...both(100, 80) },
      { hip: [95, 137], torso: 90, head: 10, lThigh: -90, lShin: -165, rThigh: -91, rShin: -166, ...both(100, 80) },
    ],
  },
  'calf-raise': {
    view: 'side',
    anchor: 'hips',
    seconds: 2,
    poses: [
      { hip: [100, 95], torso: 180, ...LEGS, toes: 0, ...ARMS_DOWN },
      { hip: [100, 87], torso: 180, ...LEGS, toes: 42, ...ARMS_DOWN },
    ],
  },
  'seated-calf-raise': {
    view: 'side',
    anchor: 'hips',
    seconds: 2,
    props: [{ kind: 'seat', seat: [55, 141], back: [52, 92], length: 40 }, { kind: 'plate' }],
    poses: [
      { hip: [72, 132], torso: 180, lFoot: [112, 168], rFoot: [115, 168], toes: 0, lHand: [108, 124], rHand: [111, 124] },
      { hip: [72, 132], torso: 180, lFoot: [112, 160], rFoot: [115, 160], toes: 42, lHand: [108, 116], rHand: [111, 116] },
    ],
  },
  'glute-bridge': {
    view: 'side',
    anchor: 'feet',
    ankleX: 132,
    seconds: 3,
    poses: [
      { torso: -90, head: 0, lUpper: 100, lFore: 92, rUpper: 102, rFore: 92, lThigh: 135, lShin: 20, rThigh: 137, rShin: 20 },
      // Top: thighs continue the shoulder-to-hip line (110 = opposite of the torso's -70), so the body is straight.
      { torso: -70, head: -20, lUpper: 104, lFore: 92, rUpper: 106, rFore: 92, lThigh: 110, lShin: 0, rThigh: 112, rShin: 0 },
    ],
  },
  'hip-thrust': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.8,
    props: [{ kind: 'bench', x: [18, 70], y: 138 }, ...BARBELL],
    poses: [
      { hip: [92, 158], torso: -122, lFoot: [150, 168], rFoot: [153, 168], lHand: [97, 150], rHand: [99, 150] },
      { hip: [102, 126], torso: -81, lFoot: [150, 168], rFoot: [153, 168], lHand: [107, 118], rHand: [109, 118] },
    ],
  },

  // ===== Hinges and back =====
  'romanian-deadlift': {
    view: 'side',
    anchor: 'feet',
    ankleX: 110,
    seconds: 3.2,
    props: DUMBBELLS,
    poses: [
      { torso: 180, ...LEGS, ...both(0, 0) },
      { torso: 125, head: 15, lThigh: 45, lShin: -8, rThigh: 46, rShin: -8, ...both(-3, -3) },
    ],
  },
  deadlift: {
    view: 'side',
    anchor: 'feet',
    ankleX: 110,
    seconds: 3.2,
    props: BARBELL,
    poses: [
      { torso: 180, ...LEGS, ...both(0, 0) },
      { torso: 132, head: 15, lThigh: 82, lShin: -25, rThigh: 83, rShin: -25, ...both(0, 0) },
    ],
  },
  'kettlebell-swing': {
    view: 'side',
    anchor: 'feet',
    ankleX: 100,
    seconds: 1.6,
    props: [{ kind: 'kettlebell', hand: 'l' }],
    poses: [
      { torso: 125, head: 15, lThigh: 40, lShin: -8, rThigh: 41, rShin: -8, ...both(-25, -25) },
      { torso: 182, ...LEGS, ...both(92, 95) },
    ],
  },
  superman: {
    view: 'side',
    anchor: 'hips',
    seconds: 3,
    poses: [
      { hip: [85, 163], torso: 90, toes: 180, lThigh: -90, lShin: -90, rThigh: -90, rShin: -90, ...both(92, 92) },
      { hip: [85, 163], torso: 100, head: 6, toes: 190, lThigh: -98, lShin: -102, rThigh: -98, rShin: -102, ...both(102, 102) },
    ],
  },
  'back-extension': {
    view: 'side',
    anchor: 'feet',
    ankleX: 60,
    ankleY: 150,
    seconds: 3,
    props: [
      { kind: 'pad', a: [46, 158], b: [64, 150] },
      { kind: 'pad', a: [116, 84], b: [128, 100] },
      { kind: 'pad', a: [92, 172], b: [122, 96] },
    ],
    poses: [
      { torso: 45, head: 10, lThigh: -40, lShin: -40, rThigh: -41, rShin: -41, ...both(-155, -15) },
      { torso: 140, head: 0, lThigh: -40, lShin: -40, rThigh: -41, rShin: -41, ...both(-60, 80) },
    ],
  },
  'bent-over-row': bentOverRow,
  'barbell-row': { ...bentOverRow, props: BARBELL },
  'single-arm-row': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.4,
    props: [{ kind: 'bench', x: [64, 182], y: 140 }, { kind: 'dumbbell', hand: 'l' }],
    poses: [
      { hip: [98, 101], torso: 111, rHand: [140, 138], rThigh: -2, rShin: -88, lFoot: [92, 168], lUpper: 0, lFore: 0 },
      { hip: [98, 101], torso: 111, rHand: [140, 138], rThigh: -2, rShin: -88, lFoot: [92, 168], lUpper: -60, lFore: 5 },
    ],
  },
  'pull-up': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.8,
    props: [{ kind: 'bar', x: [70, 134], y: 2 }],
    poses: [
      { hip: [100, 99], torso: 180, lHand: [102, 2], rHand: [105, 2], lThigh: 15, lShin: -50, rThigh: 18, rShin: -45 },
      { hip: [98, 72], torso: 178, lHand: [102, 2], rHand: [105, 2], lThigh: 20, lShin: -45, rThigh: 23, rShin: -40 },
    ],
  },
  'lat-pulldown': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [
      { kind: 'bench', x: [66, 112], y: 141 },
      { kind: 'pad', a: [116, 117], b: [134, 117] },
      { kind: 'cable', from: [100, -8], tower: 168 },
      { kind: 'handle' },
    ],
    poses: [
      { hip: [88, 132], torso: 184, lThigh: 90, lShin: 0, rThigh: 92, rShin: 2, lHand: [98, 30], rHand: [101, 30] },
      { hip: [88, 132], torso: 188, lThigh: 90, lShin: 0, rThigh: 92, rShin: 2, lHand: [100, 84], rHand: [103, 84] },
    ],
  },
  'seated-cable-row': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [{ kind: 'bench', x: [46, 106], y: 146 }, { kind: 'cable', from: [186, 140] }, { kind: 'handle' }, { kind: 'footplate' }],
    poses: [
      { hip: [78, 137], torso: 166, lFoot: [140, 150], rFoot: [143, 150], lHand: [134, 104], rHand: [137, 104] },
      { hip: [78, 137], torso: 186, lFoot: [140, 150], rFoot: [143, 150], lHand: [96, 116], rHand: [99, 116] },
    ],
  },
  'face-pull': {
    view: 'side',
    anchor: 'feet',
    ankleX: 90,
    seconds: 2.4,
    flipElbows: true,
    props: [{ kind: 'cable', from: [186, 46] }, { kind: 'handle' }],
    poses: [
      { torso: 182, ...LEGS, lHand: [140, 52], rHand: [142, 54] },
      { torso: 186, ...LEGS, lHand: [102, 40], rHand: [104, 42] },
    ],
  },

  // ===== Chest =====
  'push-up': pushUp,
  'incline-push-up': {
    ...pushUp,
    props: [{ kind: 'bench', x: [118, 178], y: 154 }],
    poses: [
      { torso: 123, lThigh: -57, lShin: -57, rThigh: -58, rShin: -58, lHand: [139, 152], rHand: [142, 152] },
      { torso: 114, head: 4, lThigh: -66, lShin: -66, rThigh: -67, rShin: -67, lHand: [139, 152], rHand: [142, 152] },
    ],
  },
  'decline-push-up': {
    ...pushUp,
    ankleY: 136,
    props: [{ kind: 'bench', x: [10, 58], y: 140 }],
    poses: [
      { torso: 99, lThigh: -81, lShin: -81, rThigh: -82, rShin: -82, lHand: [157, 166], rHand: [160, 166] },
      { torso: 92, head: 4, lThigh: -88, lShin: -88, rThigh: -89, rShin: -89, lHand: [157, 166], rHand: [160, 166] },
    ],
  },
  'wall-push-up': {
    view: 'side',
    anchor: 'feet',
    ankleX: 95,
    seconds: 2.6,
    props: [{ kind: 'wall', x: 172 }],
    poses: [
      { torso: 165, lThigh: -15, lShin: -15, rThigh: -16, rShin: -16, toes: 0, lHand: [170, 62], rHand: [170, 64] },
      { torso: 155, lThigh: -25, lShin: -25, rThigh: -26, rShin: -26, toes: 12, lHand: [170, 62], rHand: [170, 64] },
    ],
  },
  'bench-press': benchPress,
  'dumbbell-bench-press': { ...benchPress, props: [BENCH, ...DUMBBELLS] },
  'incline-press': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [INCLINE, ...DUMBBELLS],
    poses: [
      { ...ON_INCLINE, lUpper: 40, lFore: 170, rUpper: 42, rFore: 172 },
      { ...ON_INCLINE, lUpper: 170, lFore: 170, rUpper: 172, rFore: 172 },
    ],
  },
  'incline-barbell-press': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [INCLINE, ...BARBELL],
    poses: [
      { ...ON_INCLINE, lUpper: 40, lFore: 170, rUpper: 42, rFore: 172 },
      { ...ON_INCLINE, lUpper: 170, lFore: 170, rUpper: 172, rFore: 172 },
    ],
  },
  'floor-press': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: DUMBBELLS,
    poses: [
      { ...ON_FLOOR, lUpper: 80, lFore: 178, rUpper: 82, rFore: 179 },
      { ...ON_FLOOR, lUpper: 178, lFore: 179, rUpper: 179, rFore: 180 },
    ],
  },
  fly: {
    view: 'side',
    anchor: 'hips',
    seconds: 3,
    props: [BENCH, ...DUMBBELLS],
    poses: [
      { ...ON_BENCH, lUpper: 180, lFore: 178, rUpper: 181, rFore: 179 },
      // Arms open out to the sides (toward and away from us), so they look shorter.
      { ...ON_BENCH, lUpper: 178, lFore: 150, rUpper: 179, rFore: 151, reach: 0.4 },
    ],
  },
  'incline-fly': {
    view: 'side',
    anchor: 'hips',
    seconds: 3,
    props: [INCLINE, ...DUMBBELLS],
    poses: [
      { ...ON_INCLINE, lUpper: 172, lFore: 170, rUpper: 173, rFore: 171 },
      { ...ON_INCLINE, lUpper: 170, lFore: 140, rUpper: 171, rFore: 141, reach: 0.4 },
    ],
  },
  'cable-fly': {
    view: 'front',
    anchor: 'hips',
    seconds: 2.8,
    props: [
      { kind: 'cable', from: [14, 8], hand: 'l' },
      { kind: 'cable', from: [186, 8], hand: 'r' },
      { kind: 'handle' },
    ],
    poses: [
      { ...FRONT_STAND, lHand: [46, 42], rHand: [154, 42] },
      { ...FRONT_STAND, lHand: [96, 110], rHand: [104, 110] },
    ],
  },
  pullover: {
    view: 'side',
    anchor: 'hips',
    seconds: 3.2,
    props: [BENCH, { kind: 'dumbbell', hand: 'l' }],
    poses: [
      { ...ON_BENCH, lUpper: 176, lFore: 176, rUpper: 177, rFore: 177 },
      // 255 = past the head (same as -105), so the arms travel overhead, not toward the feet.
      { ...ON_BENCH, lUpper: 250, lFore: 255, rUpper: 251, rFore: 256 },
    ],
  },
  'chest-press-machine': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [SEAT, { kind: 'handle' }],
    poses: [
      { ...SEATED, torso: 184, lUpper: -60, lFore: 90, rUpper: -58, rFore: 92 },
      { ...SEATED, torso: 184, lUpper: 90, lFore: 90, rUpper: 92, rFore: 92 },
    ],
  },
  dips: {
    view: 'side',
    anchor: 'hips',
    seconds: 2.8,
    props: [{ kind: 'bar', x: [100, 152], y: 100 }],
    poses: [
      { hip: [122, 95], torso: 172, lHand: [128, 100], rHand: [131, 100], lThigh: 5, lShin: -70, rThigh: 8, rShin: -65 },
      { hip: [115, 114], torso: 160, lHand: [128, 100], rHand: [131, 100], lThigh: 10, lShin: -65, rThigh: 13, rShin: -60 },
    ],
  },
  'bench-dip': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [{ kind: 'bench', x: [28, 82], y: 136 }],
    poses: [
      { hip: [84, 128], torso: 180, lHand: [76, 134], rHand: [78, 134], lFoot: [142, 168], rFoot: [146, 168] },
      { hip: [86, 152], torso: 178, lHand: [76, 134], rHand: [78, 134], lFoot: [142, 168], rFoot: [146, 168] },
    ],
  },

  // ===== Shoulders =====
  'shoulder-press': shoulderPress,
  'barbell-press': { ...shoulderPress, props: BARBELL },
  'lateral-raise': {
    view: 'front',
    anchor: 'hips',
    seconds: 2.4,
    props: DUMBBELLS,
    poses: [
      { ...FRONT_STAND, lUpper: -10, lFore: -12, rUpper: 10, rFore: 12 },
      { ...FRONT_STAND, lUpper: -86, lFore: -92, rUpper: 86, rFore: 92 },
    ],
  },
  'front-raise': {
    view: 'side',
    anchor: 'feet',
    ankleX: 92,
    seconds: 2.4,
    props: DUMBBELLS,
    poses: [
      { torso: 180, ...LEGS, ...both(3, 5) },
      { torso: 182, ...LEGS, ...both(92, 95) },
    ],
  },
  'plate-front-raise': {
    view: 'side',
    anchor: 'feet',
    ankleX: 92,
    seconds: 2.4,
    props: [{ kind: 'plate' }],
    poses: [
      { torso: 180, ...LEGS, ...both(8, 12) },
      { torso: 182, ...LEGS, ...both(95, 98) },
    ],
  },
  'upright-row': {
    view: 'front',
    anchor: 'hips',
    seconds: 2.4,
    props: BARBELL,
    poses: [
      { ...FRONT_STAND, lHand: [94, 112], rHand: [106, 112] },
      { ...FRONT_STAND, lHand: [94, 58], rHand: [106, 58] },
    ],
  },
  'rear-delt-fly': {
    view: 'side',
    anchor: 'feet',
    ankleX: 104,
    seconds: 2.6,
    props: DUMBBELLS,
    poses: [
      { ...HINGE, ...both(0, 2) },
      // Arms open out to the sides, so they look shorter from here.
      { ...HINGE, ...both(-35, -30), reach: 0.55 },
    ],
  },
  shrug: {
    view: 'front',
    anchor: 'hips',
    seconds: 2,
    props: DUMBBELLS,
    poses: [
      { ...FRONT_STAND, lUpper: -8, lFore: -8, rUpper: 8, rFore: 8, shrug: 0 },
      { ...FRONT_STAND, lUpper: -8, lFore: -8, rUpper: 8, rFore: 8, shrug: 8 },
    ],
  },
  'shoulder-roll': {
    view: 'side',
    anchor: 'feet',
    ankleX: 96,
    seconds: 2.4,
    cycle: true,
    poses: [
      { torso: 180, ...LEGS, ...both(0, 2), shrug: 0 },
      { torso: 178, ...LEGS, ...both(12, 14), shrug: 4 },
      { torso: 180, ...LEGS, ...both(2, 4), shrug: 8 },
      { torso: 182, ...LEGS, ...both(-10, -8), shrug: 4 },
    ],
  },
  'arm-circles': {
    view: 'front',
    anchor: 'hips',
    seconds: 1.6,
    cycle: true,
    poses: [
      { ...FRONT_STAND, lHand: [42, 40], rHand: [158, 40] },
      { ...FRONT_STAND, lHand: [34, 48], rHand: [166, 48] },
      { ...FRONT_STAND, lHand: [42, 56], rHand: [158, 56] },
      { ...FRONT_STAND, lHand: [50, 48], rHand: [150, 48] },
    ],
  },

  // ===== Arms =====
  curl,
  'barbell-curl': { ...curl, props: BARBELL },
  'cable-curl': { ...curl, props: [{ kind: 'cable', from: [176, 166] }, { kind: 'handle' }] },
  'preacher-curl': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [{ kind: 'bench', x: [48, 96], y: 141 }, { kind: 'pad', a: [94, 104], b: [114, 124] }, ...DUMBBELLS],
    poses: [
      { hip: [72, 132], torso: 168, lThigh: 90, lShin: 0, rThigh: 92, rShin: 2, lUpper: 50, lFore: 50, rUpper: 52, rFore: 52 },
      { hip: [72, 132], torso: 168, lThigh: 90, lShin: 0, rThigh: 92, rShin: 2, lUpper: 50, lFore: 172, rUpper: 52, rFore: 174 },
    ],
  },
  'concentration-curl': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [{ kind: 'bench', x: [36, 100], y: 141 }, { kind: 'dumbbell', hand: 'l' }],
    poses: [
      { hip: [70, 132], torso: 140, head: 15, lThigh: 88, lShin: 0, rThigh: 92, rShin: 4, lUpper: 8, lFore: 6, rUpper: 40, rFore: 60 },
      { hip: [70, 132], torso: 140, head: 15, lThigh: 88, lShin: 0, rThigh: 92, rShin: 4, lUpper: 8, lFore: 160, rUpper: 40, rFore: 60 },
    ],
  },
  'incline-curl': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.6,
    props: [INCLINE, ...DUMBBELLS],
    poses: [
      { ...ON_INCLINE, ...both(0, 0) },
      { ...ON_INCLINE, ...both(4, 150) },
    ],
  },
  'tricep-kickback': {
    view: 'side',
    anchor: 'feet',
    ankleX: 104,
    seconds: 2.4,
    props: DUMBBELLS,
    poses: [
      { ...HINGE, torso: 115, lUpper: -62, lFore: 2, rUpper: -60, rFore: 4 },
      { ...HINGE, torso: 115, lUpper: -64, lFore: -62, rUpper: -62, rFore: -60 },
    ],
  },
  'overhead-tricep-extension': {
    view: 'side',
    anchor: 'feet',
    ankleX: 96,
    seconds: 2.6,
    props: [{ kind: 'dumbbell', hand: 'l' }],
    poses: [
      { torso: 180, ...LEGS, ...both(172, 174) },
      // 335 = down behind the head (same as -25), so the forearms swing back, not forward.
      { torso: 180, ...LEGS, ...both(168, 335) },
    ],
  },
  'tricep-pushdown': {
    view: 'side',
    anchor: 'feet',
    ankleX: 92,
    seconds: 2.4,
    props: [{ kind: 'cable', from: [124, -4], tower: 170 }, { kind: 'handle' }],
    poses: [
      { torso: 174, ...LEGS, ...both(6, 100) },
      { torso: 174, ...LEGS, ...both(4, 4) },
    ],
  },
  'skull-crusher': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.8,
    props: [BENCH, ...BARBELL],
    poses: [
      { ...ON_BENCH, lUpper: 186, lFore: 186, rUpper: 187, rFore: 187 },
      // 285 = back toward the forehead (same as -75).
      { ...ON_BENCH, lUpper: 190, lFore: 285, rUpper: 191, rFore: 286 },
    ],
  },

  // ===== Core =====
  plank: {
    view: 'side',
    anchor: 'feet',
    ankleX: 38,
    ankleY: 164,
    seconds: 4,
    poses: [
      { torso: 103, lThigh: -77, lShin: -77, rThigh: -78, rShin: -78, lUpper: 0, lFore: 90, rUpper: 2, rFore: 90 },
      { torso: 104, head: 3, lThigh: -76, lShin: -76, rThigh: -77, rShin: -77, lUpper: 0, lFore: 90, rUpper: 2, rFore: 90 },
    ],
  },
  'side-plank': {
    view: 'front',
    anchor: 'hips',
    seconds: 3.6,
    flipElbows: true,
    poses: [
      { hip: [98, 128], torso: 120, lThigh: -60, lShin: -60, rThigh: -60, rShin: -60, rHand: [144, 166], lUpper: -178, lFore: -179 },
      { hip: [96, 136], torso: 114, lThigh: -66, lShin: -66, rThigh: -66, rShin: -66, rHand: [144, 166], lUpper: -174, lFore: -176 },
    ],
  },
  'mountain-climbers': {
    view: 'side',
    anchor: 'hips',
    seconds: 0.9,
    poses: [
      { ...PLANK_TOP, lFoot: [124, 162], rFoot: [42, 166] },
      { ...PLANK_TOP, rFoot: [126, 162], lFoot: [40, 166] },
    ],
  },
  'plank-shoulder-tap': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.4,
    cycle: true,
    poses: [
      { ...PLANK_TOP, ...PLANK_LEGS },
      { ...PLANK_TOP, ...PLANK_LEGS, lHand: [140, 124] },
      { ...PLANK_TOP, ...PLANK_LEGS },
      { ...PLANK_TOP, ...PLANK_LEGS, rHand: [142, 124] },
    ],
  },
  'renegade-row': {
    view: 'side',
    anchor: 'hips',
    seconds: 2.8,
    cycle: true,
    props: DUMBBELLS,
    poses: [
      { ...PLANK_TOP, ...PLANK_LEGS },
      { ...PLANK_TOP, ...PLANK_LEGS, lHand: [122, 140] },
      { ...PLANK_TOP, ...PLANK_LEGS },
      { ...PLANK_TOP, ...PLANK_LEGS, rHand: [124, 140] },
    ],
  },
  'dead-bug': {
    view: 'side',
    anchor: 'hips',
    seconds: 5,
    cycle: true,
    poses: [
      { hip: [118, 163], torso: -90, ...both(180, 180), lThigh: 180, lShin: 90, rThigh: 181, rShin: 91 },
      { hip: [118, 163], torso: -90, lUpper: 262, lFore: 262, rUpper: 181, rFore: 181, lThigh: 180, lShin: 90, rThigh: 100, rShin: 98 },
      { hip: [118, 163], torso: -90, ...both(180, 180), lThigh: 180, lShin: 90, rThigh: 181, rShin: 91 },
      { hip: [118, 163], torso: -90, lUpper: 180, lFore: 180, rUpper: 262, rFore: 262, lThigh: 100, lShin: 98, rThigh: 181, rShin: 91 },
    ],
  },
  'bicycle-crunch': {
    view: 'side',
    anchor: 'hips',
    seconds: 1.8,
    poses: [
      { hip: [118, 163], torso: -104, head: -15, lHand: [60, 136], rHand: [62, 138], lThigh: 150, lShin: 75, rThigh: 100, rShin: 100 },
      { hip: [118, 163], torso: -100, head: -15, lHand: [62, 136], rHand: [64, 138], lThigh: 100, lShin: 100, rThigh: 150, rShin: 75 },
    ],
  },
  'russian-twist': {
    view: 'front',
    anchor: 'hips',
    seconds: 2,
    poses: [
      { hip: [100, 150], torso: 188, lThigh: -160, lShin: -20, rThigh: 160, rShin: 20, legReach: 0.5, lHand: [68, 128], rHand: [76, 130] },
      { hip: [100, 150], torso: 172, lThigh: -160, lShin: -20, rThigh: 160, rShin: 20, legReach: 0.5, lHand: [124, 130], rHand: [132, 128] },
    ],
  },
  'leg-raise': {
    view: 'side',
    anchor: 'hips',
    seconds: 3,
    poses: [
      { hip: [104, 163], torso: -90, ...both(92, 92), lThigh: 95, lShin: 95, rThigh: 96, rShin: 96 },
      { hip: [104, 163], torso: -90, ...both(92, 92), lThigh: 178, lShin: 178, rThigh: 179, rShin: 179 },
    ],
  },
  'cat-cow': {
    view: 'side',
    anchor: 'hips',
    seconds: 4,
    poses: [
      { hip: [72, 126], torso: 96, head: 35, arch: 6, lHand: [117, 168], rHand: [120, 168], lThigh: 0, lShin: -90, rThigh: 2, rShin: -88 },
      { hip: [72, 124], torso: 96, head: -40, arch: -8, lHand: [117, 168], rHand: [120, 168], lThigh: 0, lShin: -90, rThigh: 2, rShin: -88 },
    ],
  },

  // ===== Cardio =====
  walk,
  'treadmill-walk': { ...walk, props: [{ kind: 'treadmill' }] },
  jog,
  march,
  'high-knees': {
    view: 'side',
    anchor: 'hips',
    seconds: 0.8,
    poses: [
      { ...MARCH_L, hip: [100, 92], lThigh: 95, lShin: 5, rUpper: 40, rFore: 130, lUpper: -30, lFore: 40 },
      { ...MARCH_R, hip: [100, 92], rThigh: 95, rShin: 5, lUpper: 40, lFore: 130, rUpper: -30, rFore: 40 },
    ],
  },
  'jumping-jacks': {
    view: 'front',
    anchor: 'hips',
    seconds: 1.4,
    poses: [
      { hip: [100, 97], torso: 180, lUpper: -8, lFore: -5, rUpper: 8, rFore: 5, lThigh: -3, lShin: -2, rThigh: 3, rShin: 2 },
      { hip: [100, 88], torso: 180, lUpper: -95, lFore: -100, rUpper: 95, rFore: 100, lThigh: -10, lShin: -10, rThigh: 10, rShin: 10 },
      { hip: [100, 100], torso: 180, lUpper: -158, lFore: -172, rUpper: 158, rFore: 172, lThigh: -18, lShin: -18, rThigh: 18, rShin: 18 },
    ],
  },
  'jump-rope': {
    view: 'front',
    anchor: 'hips',
    seconds: 0.9,
    props: [{ kind: 'rope' }, { kind: 'handle' }],
    poses: [
      { hip: [100, 87], torso: 180, lThigh: -2, lShin: -1, rThigh: 2, rShin: 1, lHand: [72, 116], rHand: [128, 116] },
      { hip: [100, 95], torso: 180, lThigh: -2, lShin: -1, rThigh: 2, rShin: 1, lHand: [72, 120], rHand: [128, 120] },
    ],
  },
  burpee: {
    view: 'side',
    anchor: 'hips',
    seconds: 4,
    cycle: true,
    poses: [
      { hip: [100, 95], torso: 180, toes: 0, lFoot: [100, 168], rFoot: [103, 168], lHand: [101, 104], rHand: [104, 104] },
      { hip: [88, 140], torso: 115, lFoot: [100, 168], rFoot: [103, 168], lHand: [140, 166], rHand: [143, 166] },
      { hip: [99, 137], torso: 115, lFoot: [33, 168], rFoot: [36, 168], lHand: [140, 166], rHand: [143, 166] },
      { hip: [88, 140], torso: 115, lFoot: [100, 168], rFoot: [103, 168], lHand: [140, 166], rHand: [143, 166] },
      { hip: [100, 80], torso: 180, toes: 30, lFoot: [100, 153], rFoot: [103, 153], lHand: [102, -12], rHand: [106, -12] },
    ],
  },

  // ===== Stretches =====
  'side-reach': {
    view: 'front',
    anchor: 'hips',
    seconds: 5,
    cycle: true,
    poses: [
      { hip: [100, 95], torso: 180, lThigh: -6, lShin: -6, rThigh: 6, rShin: 6, lUpper: -10, lFore: -10, rUpper: 10, rFore: 10 },
      { hip: [100, 95], torso: 196, lThigh: -6, lShin: -6, rThigh: 6, rShin: 6, lUpper: -22, lFore: -14, rUpper: 200, rFore: 225 },
      { hip: [100, 95], torso: 180, lThigh: -6, lShin: -6, rThigh: 6, rShin: 6, lUpper: -10, lFore: -10, rUpper: 10, rFore: 10 },
      { hip: [100, 95], torso: 164, lThigh: -6, lShin: -6, rThigh: 6, rShin: 6, lUpper: -200, lFore: -225, rUpper: 22, rFore: 14 },
    ],
  },
  'hamstring-stretch': {
    view: 'side',
    anchor: 'feet',
    ankleX: 100,
    seconds: 5,
    poses: [
      { torso: 180, ...LEGS, ...both(0, 0) },
      { torso: 75, head: 10, lThigh: 20, lShin: -2, rThigh: 21, rShin: -2, ...both(-25, -25) },
    ],
  },
  'hip-flexor-stretch': {
    view: 'side',
    anchor: 'hips',
    seconds: 5,
    poses: [
      { hip: [92, 130], torso: 182, lFoot: [140, 168], rThigh: -15, rShin: -88, ...both(172, 175) },
      { hip: [100, 133], torso: 188, lFoot: [140, 168], rThigh: -28, rShin: -88, ...both(178, 182) },
    ],
  },
  // Kneeling, sitting back on the heels, arms long on the floor; slow breathing.
  'childs-pose': {
    view: 'side',
    anchor: 'hips',
    seconds: 5,
    poses: [
      { hip: [72, 150], torso: 96, head: -20, lThigh: 68, lShin: -88, rThigh: 70, rShin: -88, lHand: [182, 166], rHand: [185, 166] },
      { hip: [73, 147], torso: 99, head: -18, arch: -3, lThigh: 68, lShin: -88, rThigh: 70, rShin: -88, lHand: [182, 166], rHand: [185, 166] },
    ],
  },
  'chest-opener': {
    view: 'side',
    anchor: 'feet',
    ankleX: 100,
    seconds: 4,
    poses: [
      { torso: 180, ...LEGS, ...both(88, 90) },
      { torso: 182, head: 15, arch: 3, ...LEGS, ...both(-50, -55), reach: 0.8 },
    ],
  },
} satisfies Record<string, FigureMove>;

export type FigureMoveId = keyof typeof FIGURE_MOVES;
