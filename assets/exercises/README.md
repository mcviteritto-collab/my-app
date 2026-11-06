# Exercise demo clips

Put the MoveKit MP4 files for each exercise in this folder, named in lowercase with dashes,
for example `bodyweight-squats.mp4` or `incline-push-ups.mp4`.

Then list each one in `src/data/exercise-demos.ts` so the app knows which clip goes with which move.
Exercises without a clip keep opening a YouTube search.

MoveKit's license lets us use these clips inside the app, but not share or resell the raw files,
so keep this folder out of anything public.
