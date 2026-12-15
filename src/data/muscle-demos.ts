/**
 * Muscle-glow demos: our own 3D trainer in a grey sculpted finish, with the muscles a move works
 * lit up in the app's lime. Each move has three camera angles (front, side, back), and a small
 * still of each angle for the picker above the video.
 *
 * Made with the 3D demo guy tools (trainer_glow.py). Moves not listed here keep their regular video.
 */

export type MuscleView = 'front' | 'side' | 'back';

export type MuscleDemo = {
  /** The muscles the move works, main ones first, as shown under the video. */
  muscles: string[];
  /** The angle that shows the worked muscles best; the demo opens on it. */
  start: MuscleView;
  views: Record<MuscleView, { video: number; still: number }>;
};

export const MUSCLE_VIEWS: MuscleView[] = ['front', 'side', 'back'];

export const MUSCLE_DEMOS: Record<string, MuscleDemo> = {
  'seated-dumbbell-press': {
    muscles: ['Shoulders', 'Triceps'],
    start: 'front',
    views: {
      front: { video: require('../../assets/exercises/glow/seated-dumbbell-press-front.mp4'), still: require('../../assets/exercises/glow/seated-dumbbell-press-front.jpg') },
      side: { video: require('../../assets/exercises/glow/seated-dumbbell-press-side.mp4'), still: require('../../assets/exercises/glow/seated-dumbbell-press-side.jpg') },
      back: { video: require('../../assets/exercises/glow/seated-dumbbell-press-back.mp4'), still: require('../../assets/exercises/glow/seated-dumbbell-press-back.jpg') },
    },
  },
  'bodyweight-squat': {
    muscles: ['Quads', 'Glutes', 'Hamstrings'],
    start: 'front',
    views: {
      front: { video: require('../../assets/exercises/glow/bodyweight-squat-front.mp4'), still: require('../../assets/exercises/glow/bodyweight-squat-front.jpg') },
      side: { video: require('../../assets/exercises/glow/bodyweight-squat-side.mp4'), still: require('../../assets/exercises/glow/bodyweight-squat-side.jpg') },
      back: { video: require('../../assets/exercises/glow/bodyweight-squat-back.mp4'), still: require('../../assets/exercises/glow/bodyweight-squat-back.jpg') },
    },
  },
  'push-up': {
    muscles: ['Chest', 'Shoulders', 'Triceps'],
    start: 'side',
    views: {
      front: { video: require('../../assets/exercises/glow/push-up-front.mp4'), still: require('../../assets/exercises/glow/push-up-front.jpg') },
      side: { video: require('../../assets/exercises/glow/push-up-side.mp4'), still: require('../../assets/exercises/glow/push-up-side.jpg') },
      back: { video: require('../../assets/exercises/glow/push-up-back.mp4'), still: require('../../assets/exercises/glow/push-up-back.jpg') },
    },
  },
  curl: {
    muscles: ['Biceps', 'Forearms'],
    start: 'front',
    views: {
      front: { video: require('../../assets/exercises/glow/curl-front.mp4'), still: require('../../assets/exercises/glow/curl-front.jpg') },
      side: { video: require('../../assets/exercises/glow/curl-side.mp4'), still: require('../../assets/exercises/glow/curl-side.jpg') },
      back: { video: require('../../assets/exercises/glow/curl-back.mp4'), still: require('../../assets/exercises/glow/curl-back.jpg') },
    },
  },
  'bent-over-row': {
    muscles: ['Lats', 'Upper back', 'Rear shoulders', 'Biceps'],
    start: 'back',
    views: {
      front: { video: require('../../assets/exercises/glow/bent-over-row-front.mp4'), still: require('../../assets/exercises/glow/bent-over-row-front.jpg') },
      side: { video: require('../../assets/exercises/glow/bent-over-row-side.mp4'), still: require('../../assets/exercises/glow/bent-over-row-side.jpg') },
      back: { video: require('../../assets/exercises/glow/bent-over-row-back.mp4'), still: require('../../assets/exercises/glow/bent-over-row-back.jpg') },
    },
  },
};
