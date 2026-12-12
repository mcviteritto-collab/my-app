/**
 * Everything the voice coach can say.
 *
 * Every line has an id and its words. When `assets/coach/<id>.mp3` exists (made once with
 * scripts/make-coach-voice.mjs), the app plays that recording. Otherwise the phone's own voice
 * reads the words, so the coach works before any recordings are made and for moves added later.
 *
 * Scripture is King James Version (public domain), the same as the verse cards.
 */
export type CoachLine = { id: string; text: string };

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** 0–999 as words, for the spoken lines: 45 → "forty-five". */
export function numberWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
  const rest = n % 100;
  return `${ONES[Math.floor(n / 100)]} hundred${rest ? ` ${numberWords(rest)}` : ''}`;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** File-safe id piece: "Dips (assisted if needed)" → "dips-assisted-if-needed". */
export function slug(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** "Seconds" or "minutes" spoken naturally: 90 → "one minute thirty", 45 → "forty-five seconds". */
export function durationWords(seconds: number) {
  if (seconds < 60) return `${numberWords(seconds)} seconds`;
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  const minWords = `${numberWords(min)} ${min === 1 ? 'minute' : 'minutes'}`;
  return sec ? `${minWords} ${numberWords(sec)}` : minWords;
}

// ---- Lines built from the workout itself ----

const SPOKEN_NAMES: Record<string, string> = {
  'Cardio, any': 'cardio, any kind you like',
};

export const lines = {
  move: (name: string): CoachLine => {
    const spoken = SPOKEN_NAMES[name] ?? name.replace(/\s*\(([^)]*)\)/g, ', $1');
    return { id: `move-${slug(name)}`, text: `Next up: ${spoken}.` };
  },
  setOf: (n: number, of: number, unit: 'set' | 'round'): CoachLine =>
    n === of
      ? { id: `final-${unit}`, text: unit === 'set' ? 'Final set. Give it everything.' : 'Final round. Finish strong.' }
      : { id: `${unit}-${n}-of-${of}`, text: `${cap(unit)} ${numberWords(n)} of ${numberWords(of)}.` },
  reps: (n: number): CoachLine => ({ id: `reps-${n}`, text: `${cap(numberWords(n))} ${n === 1 ? 'rep' : 'reps'}.` }),
  repRange: (a: number, b: number): CoachLine => ({
    id: `reps-${a}-${b}`,
    text: `${cap(numberWords(a))} to ${numberWords(b)} reps.`,
  }),
  each: (part: string): CoachLine => ({ id: `each-${part}`, text: `Each ${part}.` }),
  time: (seconds: number): CoachLine => ({ id: `time-${seconds}`, text: `${cap(durationWords(seconds))}.` }),
  rest: (seconds: number): CoachLine => ({ id: `rest-${seconds}`, text: `Rest ${durationWords(seconds)}.` }),
};

// ---- Fixed lines ----

export const FIXED = {
  start: { id: 'start', text: "Let's go. I'll talk you through every set. Tap Set done when you finish your reps." },
  warmUp: { id: 'move-warm-up', text: 'Warm up first. March in place, roll your shoulders and gently swing your legs.' },
  repsMax: { id: 'reps-max', text: 'As many as you can, with good form.' },
  repsFailure: { id: 'reps-failure', text: "Go until you can't do another good rep." },
  straightIn: { id: 'straight-in', text: 'No rest. Straight into the next one.' },
  halfway: { id: 'halfway', text: "Halfway. You've got this." },
  switchSides: { id: 'switch-sides', text: 'Switch sides.' },
  oneMinuteLeft: { id: 'one-minute-left', text: 'One minute left.' },
  tenLeft: { id: 'ten-left', text: 'Ten seconds left.' },
  countdown: { id: 'countdown', text: 'Three. Two. One.' },
  timeUp: { id: 'time-up', text: 'Time.' },
  getReady: { id: 'get-ready', text: 'Ten seconds. Get ready.' },
  paused: { id: 'paused', text: 'Paused. Take your time.' },
  resumed: { id: 'resumed', text: "Let's pick it back up." },
  complete: {
    id: 'workout-complete',
    text: 'Workout complete. You showed up today, and that matters. Take a moment to give thanks.',
  },
} satisfies Record<string, CoachLine>;

/** Lines picked at random, so the coach doesn't sound like a recording on repeat. */
export const POOLS = {
  go: [
    { id: 'go-1', text: "Ready? Let's go." },
    { id: 'go-2', text: 'Begin.' },
    { id: 'go-3', text: "Here we go. You've got this." },
    { id: 'go-4', text: 'Nice and controlled. Go.' },
  ],
  push: [
    { id: 'push-1', text: 'Good form. Keep breathing.' },
    { id: 'push-2', text: "Stay with it. You're stronger than you think." },
    { id: 'push-3', text: 'Not in your own strength. Keep going.' },
    { id: 'push-4', text: "Push. You didn't come this far to quit now." },
    { id: 'push-5', text: 'Slow and steady. Every rep counts.' },
    { id: 'push-6', text: 'Finish strong. A few more.' },
    { id: 'push-7', text: 'Chest up. Stay tight.' },
    { id: 'push-8', text: 'Run your race. Keep going.' },
    { id: 'push-9', text: 'This is where it counts. Dig in.' },
    { id: 'push-10', text: "Don't hold back. Last ones." },
  ],
  setDone: [
    { id: 'set-done-1', text: 'Good set.' },
    { id: 'set-done-2', text: 'Nice work.' },
    { id: 'set-done-3', text: "That's it. Well done." },
    { id: 'set-done-4', text: 'Strong set.' },
  ],
  moveDone: [
    { id: 'move-done-1', text: "That move's done. Great work." },
    { id: 'move-done-2', text: 'Done. Grab some water if you need it.' },
    { id: 'move-done-3', text: 'Finished. Be proud of that one.' },
  ],
  verse: [
    { id: 'verse-1', text: 'Breathe. I can do all things through Christ which strengtheneth me. Philippians four thirteen.' },
    { id: 'verse-2', text: 'They shall run, and not be weary; they shall walk, and not faint. Isaiah forty thirty-one.' },
    { id: 'verse-3', text: 'Be strong and of a good courage. The Lord thy God is with thee. Joshua one nine.' },
    { id: 'verse-4', text: 'Let us not be weary in well doing: for in due season we shall reap. Galatians six nine.' },
    { id: 'verse-5', text: "His compassions fail not. They are new every morning. Lamentations three twenty-three." },
    { id: 'verse-6', text: 'Glorify God in your body. First Corinthians six twenty.' },
    { id: 'verse-7', text: 'Let us run with patience the race that is set before us. Hebrews twelve one.' },
    { id: 'verse-8', text: 'The joy of the Lord is your strength. Nehemiah eight ten.' },
  ],
} satisfies Record<string, CoachLine[]>;

export type PoolName = keyof typeof POOLS;
