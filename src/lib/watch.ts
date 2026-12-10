import { NativeModule, requireOptionalNativeModule } from 'expo';

import type { Profile } from '@/data/types';
import { workoutById } from '@/data/workouts';
import { verseOfTheDay } from '@/data/faith';
import { addDays, dayKey } from '@/lib/dates';
import { canUse } from '@/lib/progress';
import { graceStreak } from '@/lib/streak';
import { todayPlan, type Session } from '@/lib/today';

/*
 * The Apple Watch link. The native side lives in modules/watch-connect, and the watch app itself
 * (SwiftUI) in targets/watch. Keep the shapes below in sync with targets/watch/Models.swift.
 */

type WatchEvents = { onWatchMessage: () => void };

declare class WatchConnectModule extends NativeModule<WatchEvents> {
  isSupported(): boolean;
  sendContext(json: string): Promise<boolean>;
  takePending(): string[];
}

// null on Android, web, Expo Go and iPads: everything below then does nothing.
const native = requireOptionalNativeModule<WatchConnectModule>('WatchConnect');

export const watchSupported = !!native && native.isSupported();

export type WatchMove = { name: string; amount: string };
export type WatchBlock = { label: string; moves: WatchMove[] };
export type WatchWorkout = {
  id: string;
  title: string;
  emoji: string;
  eyebrow: string;
  /** Apple Health activity type, same rule as the phone's workout player. */
  kind: 'strength' | 'hiit' | 'other';
  rest: boolean;
  /** Quick workouts repeat the whole list this many times. */
  rounds: number;
  /** Default rest between sets or moves, in seconds. */
  restSec: number;
  /** Quick workouts rest after every move; Gym Split supersets go back to back. */
  restBetweenMoves: boolean;
  blocks: WatchBlock[];
};
export type WatchDay = {
  /** Local "YYYY-MM-DD". */
  date: string;
  workout: WatchWorkout;
  locked: boolean;
  done: boolean;
  verse: { ref: string; text: string };
};
/** What the watch shows. Today and tomorrow, so it still knows what to do after midnight. */
export type WatchPlan =
  | { v: 1; signedIn: false }
  | { v: 1; signedIn: true; name: string; streak: number; streakTodayDone: boolean; days: WatchDay[] };

/** A workout finished on the watch (already saved to Apple Health there). */
export type WatchFinished = {
  uid: string;
  workoutId: string;
  /** ISO time the workout ended. */
  end: string;
  title?: string;
  start?: string;
  kcal?: number;
  avgHR?: number;
};

function toWatchWorkout(s: Session): WatchWorkout {
  return {
    id: s.id,
    title: s.title,
    emoji: s.emoji,
    eyebrow: s.eyebrow,
    kind: /hiit/i.test(s.title) ? 'hiit' : s.kind === 'split' ? 'strength' : 'other',
    rest: !!s.rest,
    rounds: s.kind === 'quick' ? (workoutById(s.id)?.rounds ?? 1) : 1,
    restSec: s.kind === 'split' ? 60 : 45,
    restBetweenMoves: s.kind === 'quick',
    // Names and amounts only: tips and videos stay on the phone to keep the watch payload small.
    blocks: s.blocks.map((b) => ({
      label: b.label,
      moves: b.moves.map((m) => ({ name: m.name, amount: m.amount })),
    })),
  };
}

function toWatchDay(s: Session, date: Date, locked: boolean, done: boolean): WatchDay {
  const { ref, text } = verseOfTheDay(date);
  return { date: dayKey(date), workout: toWatchWorkout(s), locked, done, verse: { ref, text } };
}

export function buildWatchPlan(profile: Profile, name: string, now = new Date()): WatchPlan {
  const plan = todayPlan(profile);
  const streak = graceStreak(profile, now);
  const days = plan
    ? [
        toWatchDay(plan.today, now, plan.locked, plan.doneToday),
        toWatchDay(plan.tomorrow, addDays(now, 1), !canUse(plan.tomorrow, profile), false),
      ]
    : [];
  return { v: 1, signedIn: true, name, streak: streak.days, streakTodayDone: streak.todayDone, days };
}

let lastSent = '';

/** Sends the plan to the watch, skipping repeats. If no watch is ready, the phone sends it later. */
export function sendWatchPlan(plan: WatchPlan) {
  if (!native) return;
  const json = JSON.stringify(plan);
  if (json === lastSent) return;
  lastSent = json;
  native.sendContext(json).catch(() => {
    lastSent = '';
  });
}

function isFinished(w: unknown): w is WatchFinished {
  const x = w as WatchFinished | null;
  return typeof x?.uid === 'string' && typeof x.workoutId === 'string' && typeof x.end === 'string';
}

/** Workouts finished on the watch since the last call. Each one is handed out only once. */
export function takeWatchWorkouts(): WatchFinished[] {
  if (!native) return [];
  return native.takePending().flatMap((json) => {
    try {
      const w: unknown = JSON.parse(json);
      return isFinished(w) && !Number.isNaN(Date.parse(w.end)) ? [w] : [];
    } catch {
      return [];
    }
  });
}

/** Calls `listener` whenever the watch sends something. Returns the unsubscribe function. */
export function onWatchMessage(listener: () => void) {
  if (!native) return () => {};
  const sub = native.addListener('onWatchMessage', listener);
  return () => sub.remove();
}
