// Written by the 3D demo guy tools (sync_app_videos.py). Run that again to add newly rendered moves.

/** Our own 3D trainer video for each finished move, keyed by move id. */
export const MOVE_VIDEOS: Record<string, number> = {
  'back-extension': require('../../assets/exercises/3d/back-extension.mp4'),
  'barbell-row': require('../../assets/exercises/3d/barbell-row.mp4'),
  'barbell-squat': require('../../assets/exercises/3d/barbell-squat.mp4'),
  'bench-dip': require('../../assets/exercises/3d/bench-dip.mp4'),
  'bench-press': require('../../assets/exercises/3d/bench-press.mp4'),
  'bent-over-row': require('../../assets/exercises/3d/bent-over-row.mp4'),
  'bodyweight-squat': require('../../assets/exercises/3d/bodyweight-squat.mp4'),
  'box-jump': require('../../assets/exercises/3d/box-jump.mp4'),
  'bulgarian-split-squat': require('../../assets/exercises/3d/bulgarian-split-squat.mp4'),
  'cable-fly': require('../../assets/exercises/3d/cable-fly.mp4'),
  'calf-raise': require('../../assets/exercises/3d/calf-raise.mp4'),
  'chair-squat': require('../../assets/exercises/3d/chair-squat.mp4'),
  'chest-press-machine': require('../../assets/exercises/3d/chest-press-machine.mp4'),
  'deadlift': require('../../assets/exercises/3d/deadlift.mp4'),
  'decline-push-up': require('../../assets/exercises/3d/decline-push-up.mp4'),
  'dips': require('../../assets/exercises/3d/dips.mp4'),
  'dumbbell-bench-press': require('../../assets/exercises/3d/dumbbell-bench-press.mp4'),
  'dumbbell-lunge': require('../../assets/exercises/3d/dumbbell-lunge.mp4'),
  'dumbbell-squat': require('../../assets/exercises/3d/dumbbell-squat.mp4'),
  'face-pull': require('../../assets/exercises/3d/face-pull.mp4'),
  'floor-press': require('../../assets/exercises/3d/floor-press.mp4'),
  'fly': require('../../assets/exercises/3d/fly.mp4'),
  'glute-bridge': require('../../assets/exercises/3d/glute-bridge.mp4'),
  'goblet-squat': require('../../assets/exercises/3d/goblet-squat.mp4'),
  'hip-thrust': require('../../assets/exercises/3d/hip-thrust.mp4'),
  'incline-barbell-press': require('../../assets/exercises/3d/incline-barbell-press.mp4'),
  'incline-fly': require('../../assets/exercises/3d/incline-fly.mp4'),
  'incline-press': require('../../assets/exercises/3d/incline-press.mp4'),
  'incline-push-up': require('../../assets/exercises/3d/incline-push-up.mp4'),
  'jump-squat': require('../../assets/exercises/3d/jump-squat.mp4'),
  'kettlebell-swing': require('../../assets/exercises/3d/kettlebell-swing.mp4'),
  'lat-pulldown': require('../../assets/exercises/3d/lat-pulldown.mp4'),
  'leg-curl': require('../../assets/exercises/3d/leg-curl.mp4'),
  'leg-extension': require('../../assets/exercises/3d/leg-extension.mp4'),
  'leg-press': require('../../assets/exercises/3d/leg-press.mp4'),
  'lunge': require('../../assets/exercises/3d/lunge.mp4'),
  'pull-up': require('../../assets/exercises/3d/pull-up.mp4'),
  'pullover': require('../../assets/exercises/3d/pullover.mp4'),
  'push-up': require('../../assets/exercises/3d/push-up.mp4'),
  'romanian-deadlift': require('../../assets/exercises/3d/romanian-deadlift.mp4'),
  'seated-cable-row': require('../../assets/exercises/3d/seated-cable-row.mp4'),
  'seated-calf-raise': require('../../assets/exercises/3d/seated-calf-raise.mp4'),
  'single-arm-row': require('../../assets/exercises/3d/single-arm-row.mp4'),
  'split-squat': require('../../assets/exercises/3d/split-squat.mp4'),
  'step-up': require('../../assets/exercises/3d/step-up.mp4'),
  'superman': require('../../assets/exercises/3d/superman.mp4'),
  'wall-push-up': require('../../assets/exercises/3d/wall-push-up.mp4'),
};

/**
 * Exercise names (lowercase) for the newer 3D-only moves, only once their video is finished.
 * These win over the older matches in exercise-demos.ts.
 */
export const NEW_MOVE_NAMES: Record<string, string> = {
};
