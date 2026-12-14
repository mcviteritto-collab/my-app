import type { GoalId, PersonalGoal } from './types';

export const GOALS: { id: GoalId; emoji: string; title: string; blurb: string }[] = [
  { id: 'lose-weight', emoji: '🔥', title: 'Lose weight', blurb: 'Burn fat and feel lighter' },
  { id: 'build-muscle', emoji: '💪', title: 'Build strength', blurb: 'Get stronger, add some muscle' },
  { id: 'get-active', emoji: '🚶', title: 'Get moving', blurb: 'Build a habit, start small' },
  { id: 'more-energy', emoji: '⚡', title: 'More energy', blurb: 'Sleep better, feel better' },
];

export function goalById(id: GoalId) {
  return GOALS.find((g) => g.id === id) ?? GOALS[0];
}

// Starter goals added after onboarding, so the Goals tab isn't empty on day one.
export function starterGoals(goals: GoalId[], daysPerWeek: number): Omit<PersonalGoal, 'id'>[] {
  const common = [
    { title: 'Workouts this month', target: daysPerWeek * 4, unit: 'workouts', progress: 0 },
    { title: 'Morning devotional', target: 7, unit: 'days', progress: 0 },
    { title: 'Drink 8 glasses of water', target: 7, unit: 'days', progress: 0 },
  ];
  const byGoal: Record<GoalId, Omit<PersonalGoal, 'id'>> = {
    'lose-weight': { title: 'Meal prep Sundays', target: 4, unit: 'weeks', progress: 0 },
    'build-muscle': { title: 'Hit protein at every meal', target: 14, unit: 'days', progress: 0 },
    'get-active': { title: 'Walk 7,000 steps', target: 10, unit: 'days', progress: 0 },
    'more-energy': { title: 'In bed by 11pm', target: 14, unit: 'nights', progress: 0 },
  };
  return [...common, ...goals.map((g) => byGoal[g])];
}
