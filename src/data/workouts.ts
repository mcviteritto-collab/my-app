import { EQUIPMENT_RANK, goalsOf, minutesOf, workoutLevel } from '@/lib/answers';

import type { Answers, Equipment, GoalId, Level } from './types';

/** `video` is an optional link to your own demo video; without it the app finds one on YouTube. */
export type Exercise = { name: string; amount: string; tip: string; video?: string };

export type Workout = {
  id: string;
  title: string;
  emoji: string;
  minutes: number;
  level: Level;
  equipment: Equipment;
  goals: GoalId[];
  free: boolean;
  summary: string;
  rounds: number;
  exercises: Exercise[];
};

export const WORKOUTS: Workout[] = [
  {
    id: 'first-steps',
    title: 'First Steps',
    emoji: '🌱',
    minutes: 10,
    level: 'brand-new',
    equipment: 'none',
    goals: ['get-active', 'more-energy', 'lose-weight'],
    free: true,
    summary: 'Your very first workout. Gentle, no equipment, done in your living room.',
    rounds: 2,
    exercises: [
      { name: 'March in place', amount: '60 sec', tip: 'Swing your arms and lift your knees to a comfy height.' },
      { name: 'Wall push-ups', amount: '8 reps', tip: 'Hands on a wall at shoulder height. Keep your body straight.' },
      { name: 'Chair squats', amount: '8 reps', tip: 'Sit down onto a chair slowly, then stand back up.' },
      { name: 'Standing side reach', amount: '30 sec', tip: 'Reach one arm overhead and lean gently. Switch sides.' },
    ],
  },
  {
    id: 'walk-and-tone',
    title: 'Walk & Tone',
    emoji: '🚶',
    minutes: 20,
    level: 'brand-new',
    equipment: 'none',
    goals: ['lose-weight', 'get-active'],
    free: true,
    summary: 'A brisk walk with simple bodyweight moves in between. Do it outside or indoors.',
    rounds: 3,
    exercises: [
      { name: 'Brisk walk', amount: '4 min', tip: 'Walk fast enough that talking takes a little effort.' },
      { name: 'Bodyweight squats', amount: '10 reps', tip: 'Push your hips back like sitting in a chair.' },
      { name: 'Incline push-ups', amount: '8 reps', tip: 'Use a bench, counter or stairs.' },
      { name: 'Calf raises', amount: '15 reps', tip: 'Rise up on your toes, lower slowly.' },
    ],
  },
  {
    id: 'morning-wake-up',
    title: 'Morning Wake-Up',
    emoji: '☀️',
    minutes: 10,
    level: 'brand-new',
    equipment: 'none',
    goals: ['more-energy', 'get-active'],
    free: true,
    summary: 'Loosen up and wake your body before the day starts.',
    rounds: 2,
    exercises: [
      { name: 'Cat-cow stretch', amount: '45 sec', tip: 'On hands and knees, round then arch your back slowly.' },
      { name: 'Arm circles', amount: '30 sec', tip: 'Small circles forward, then backward.' },
      { name: 'Glute bridges', amount: '10 reps', tip: 'Lie on your back, squeeze your glutes to lift your hips.' },
      { name: 'Jumping jacks (or step jacks)', amount: '30 sec', tip: 'Step side to side instead of jumping if you need to.' },
    ],
  },
  {
    id: 'fat-burn-circuit',
    title: 'Fat-Burn Circuit',
    emoji: '🔥',
    minutes: 20,
    level: 'some-experience',
    equipment: 'none',
    goals: ['lose-weight', 'more-energy'],
    free: false,
    summary: 'Short bursts of work with rest in between to get your heart rate up.',
    rounds: 3,
    exercises: [
      { name: 'Jumping jacks', amount: '40 sec', tip: 'Land softly on the balls of your feet.' },
      { name: 'Reverse lunges', amount: '10 each leg', tip: 'Step back and lower your back knee toward the floor.' },
      { name: 'Mountain climbers', amount: '30 sec', tip: 'Go slow and steady. Form beats speed.' },
      { name: 'Plank', amount: '30 sec', tip: 'Elbows under shoulders, squeeze your belly.' },
    ],
  },
  {
    id: 'dumbbell-basics',
    title: 'Dumbbell Basics',
    emoji: '🏋️',
    minutes: 20,
    level: 'brand-new',
    equipment: 'dumbbells',
    goals: ['build-muscle', 'lose-weight'],
    free: false,
    summary: 'Learn the 4 moves every strength routine is built on, with light dumbbells.',
    rounds: 3,
    exercises: [
      { name: 'Goblet squat', amount: '10 reps', tip: 'Hold one dumbbell at your chest. Sit back and down.' },
      { name: 'Bent-over row', amount: '10 reps', tip: 'Hinge forward with a flat back, pull to your ribs.' },
      { name: 'Floor press', amount: '10 reps', tip: 'Lie on the floor, press both dumbbells up.' },
      { name: 'Romanian deadlift', amount: '10 reps', tip: 'Slight knee bend, push hips back, feel your hamstrings.' },
    ],
  },
  {
    id: 'strength-builder',
    title: 'Strength Builder',
    emoji: '💪',
    minutes: 30,
    level: 'some-experience',
    equipment: 'dumbbells',
    goals: ['build-muscle'],
    free: false,
    summary: 'A full-body session to build real strength. Add weight when 12 reps feels easy.',
    rounds: 4,
    exercises: [
      { name: 'Dumbbell squat', amount: '12 reps', tip: 'Dumbbells at your sides, chest tall.' },
      { name: 'Shoulder press', amount: '10 reps', tip: 'Press straight overhead without arching your back.' },
      { name: 'Split squat', amount: '8 each leg', tip: 'Long stance, drop your back knee straight down.' },
      { name: 'Single-arm row', amount: '10 each arm', tip: 'One hand on a bench, pull elbow toward your hip.' },
      { name: 'Dead bug', amount: '10 reps', tip: 'Keep your lower back pressed into the floor.' },
    ],
  },
  {
    id: 'gym-intro',
    title: 'Gym Intro',
    emoji: '🏢',
    minutes: 30,
    level: 'brand-new',
    equipment: 'gym',
    goals: ['build-muscle', 'lose-weight', 'get-active'],
    free: false,
    summary: 'Nervous about the gym? These machines are simple and safe to learn on.',
    rounds: 3,
    exercises: [
      { name: 'Treadmill warm-up', amount: '5 min', tip: 'Brisk walk, slight incline.' },
      { name: 'Leg press', amount: '12 reps', tip: 'Feet shoulder-width, don’t lock your knees at the top.' },
      { name: 'Lat pulldown', amount: '12 reps', tip: 'Pull the bar to your upper chest, not behind your head.' },
      { name: 'Chest press machine', amount: '12 reps', tip: 'Handles at chest height, push smoothly.' },
      { name: 'Seated cable row', amount: '12 reps', tip: 'Sit tall, squeeze your shoulder blades.' },
    ],
  },
  {
    id: 'stretch-and-reset',
    title: 'Stretch & Reset',
    emoji: '🧘',
    minutes: 10,
    level: 'brand-new',
    equipment: 'none',
    goals: ['more-energy', 'get-active'],
    free: false,
    summary: 'Ease sore muscles and calm your mind. Great for rest days or before bed.',
    rounds: 1,
    exercises: [
      { name: "Child's pose", amount: '60 sec', tip: 'Knees wide, arms forward, breathe slowly.' },
      { name: 'Hamstring stretch', amount: '45 sec each', tip: 'Sit with one leg out, reach toward your toes.' },
      { name: 'Hip flexor stretch', amount: '45 sec each', tip: 'Half-kneel and gently push your hips forward.' },
      { name: 'Chest opener', amount: '45 sec', tip: 'Clasp hands behind your back and lift gently.' },
    ],
  },
  {
    id: 'cardio-boost',
    title: 'Cardio Boost',
    emoji: '❤️',
    minutes: 30,
    level: 'some-experience',
    equipment: 'gym',
    goals: ['lose-weight', 'more-energy'],
    free: false,
    summary: 'Intervals on the bike or rower to build your fitness fast.',
    rounds: 6,
    exercises: [
      { name: 'Easy pace', amount: '3 min', tip: 'Any cardio machine. Warm up gradually.' },
      { name: 'Fast pace', amount: '1 min', tip: 'Push hard, but stay in control.' },
      { name: 'Recovery pace', amount: '1 min', tip: 'Slow right down and catch your breath.' },
    ],
  },
];

export function workoutById(id: string) {
  return WORKOUTS.find((w) => w.id === id);
}

/** Workouts that fit the user's answers, best match first. */
export function recommendWorkouts(answers: Answers | null): Workout[] {
  if (!answers) return WORKOUTS;
  return WORKOUTS.filter((w) => EQUIPMENT_RANK[w.equipment] <= EQUIPMENT_RANK[answers.equipment])
    .map((w) => {
      let score = 0;
      // Equipment you have also unlocks workouts that need less (EQUIPMENT_RANK).
      // The main goal counts most; any other goal picked still counts.
      const goals = goalsOf(answers);
      if (w.goals.includes(goals[0])) score += 3;
      else if (goals.some((g) => w.goals.includes(g))) score += 2;
      const level = workoutLevel(answers.level);
      if (w.level === level) score += 2;
      if (level === 'brand-new' && w.level === 'some-experience') score -= 2;
      score -= Math.min(...minutesOf(answers).map((m) => Math.abs(w.minutes - m))) / 10;
      return { w, score };
    })
    .sort((a, b) => b.score - a.score)
    .map(({ w }) => w);
}
