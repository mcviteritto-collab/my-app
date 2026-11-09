import type { FigureMove } from '@/lib/figure';

/**
 * Our own exercise animations ("Faith for Fitness Motion"). Each move is a few key poses;
 * the figure moves smoothly between them. See src/lib/figure.ts for how angles work
 * (0 = down, 90 = forward, 180 = up, -90 = backward).
 */
export const FIGURE_MOVES = {
  // Side view. Hips sit back and down, chest stays up, arms reach forward for balance.
  'bodyweight-squat': {
    view: 'side',
    anchor: 'feet',
    ankleX: 108,
    seconds: 3.2,
    poses: [
      { torso: 180, lUpper: 8, lFore: 12, rUpper: 14, rFore: 18, lThigh: 0, lShin: 0, rThigh: 2, rShin: 0 },
      { torso: 146, head: -12, lUpper: 82, lFore: 88, rUpper: 86, rFore: 92, lThigh: 84, lShin: -28, rThigh: 86, rShin: -28 },
    ],
  },

  // Front view. Hop: arms and legs go out together, then back in.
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

  // Side view, lying on the back (head to the left). Squeeze glutes, lift hips in a straight line.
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
} satisfies Record<string, FigureMove>;

export type FigureMoveId = keyof typeof FIGURE_MOVES;
