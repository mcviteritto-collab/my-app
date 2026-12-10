import { createAudioPlayer, setAudioModeAsync, setIsAudioActiveAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';

import { COACH_CLIPS } from '@/data/coach-clips';
import { POOLS, type CoachLine, type PoolName } from '@/data/coach-script';

/**
 * The coach's voice: plays lines one after another. Each line uses its recording when there is
 * one, and the phone's own voice otherwise. While the coach talks, music from other apps gets
 * quieter, then goes back to normal.
 */

let queue: CoachLine[] = [];
let running = false;
let muted = false;
/** Bumped by stop(), so a line that was cut off doesn't start the next one. */
let generation = 0;
let current: AudioPlayer | null = null;
let ready: Promise<void> | null = null;
const lastPick: Partial<Record<PoolName, string>> = {};

function setUp() {
  ready ??= setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'duckOthers',
    shouldPlayInBackground: false,
  }).catch(() => undefined);
  return ready;
}

/** A random line from a pool, never the same one twice in a row. */
export function pick(pool: PoolName): CoachLine {
  const options = POOLS[pool].filter((l) => l.id !== lastPick[pool]);
  const line = options[Math.floor(Math.random() * options.length)];
  lastPick[pool] = line.id;
  return line;
}

export function say(...lines: CoachLine[]) {
  if (muted || lines.length === 0) return;
  queue.push(...lines);
  if (!running) void run();
}

/** Stops talking now and forgets anything waiting. */
export function stop() {
  generation++;
  queue = [];
  current?.pause();
  void Speech.stop();
}

export function setMuted(value: boolean) {
  muted = value;
  if (value) stop();
}

export function isMuted() {
  return muted;
}

/** Lets other apps' music go back to full volume (call when leaving the coach). */
export async function release() {
  stop();
  await setIsAudioActiveAsync(false).catch(() => undefined);
  await setIsAudioActiveAsync(true).catch(() => undefined);
}

async function run() {
  running = true;
  const gen = generation;
  await setUp();
  while (queue.length > 0 && gen === generation) {
    const line = queue.shift()!;
    await playLine(line, gen);
  }
  running = false;
  // Something new may have been queued after a stop() while this loop was finishing.
  if (queue.length > 0) void run();
  else if (gen === generation) await unduck();
}

/** Ends ducking once the coach has been quiet for a moment. */
let unduckTimer: ReturnType<typeof setTimeout> | null = null;
async function unduck() {
  if (unduckTimer) clearTimeout(unduckTimer);
  unduckTimer = setTimeout(() => {
    if (!running && queue.length === 0) {
      void setIsAudioActiveAsync(false)
        .then(() => setIsAudioActiveAsync(true))
        .catch(() => undefined);
    }
  }, 400);
}

function playLine(line: CoachLine, gen: number): Promise<void> {
  const clip = COACH_CLIPS[line.id];
  return new Promise<void>((resolve) => {
    let done = false;
    let cleanup: (() => void) | null = null;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      cleanup?.();
      resolve();
    };
    // Never let one stuck line silence the rest of the workout.
    const guard = setTimeout(finish, 15000);
    if (gen !== generation) return finish();

    if (clip !== undefined) {
      const player = createAudioPlayer(clip, { keepAudioSessionActive: true });
      current = player;
      const sub = player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish || gen !== generation) finish();
      });
      cleanup = () => {
        sub.remove();
        player.remove();
        if (current === player) current = null;
      };
      player.play();
    } else {
      Speech.speak(line.text, {
        rate: 1,
        onDone: finish,
        onStopped: finish,
        onError: finish,
      });
    }
  });
}
