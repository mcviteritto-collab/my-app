import type { PlanId } from './types';

// Fair pricing: yearly is a real, modest discount (12 × $5.99 = $71.88 → $47.99), not an inflated anchor.
export const PLANS: {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  note?: string;
  features: string[];
}[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: [
      'Grace Streak and weekly progress',
      'Verse of the Day',
      'Week 1 of the 4-Week Plan and Gym Split',
      '3 beginner workouts with video demos',
      'Starter meal-prep plan with grocery list',
      'Goal tracking',
    ],
  },
  {
    id: 'monthly',
    name: 'Monthly',
    price: '$5.99',
    period: 'per month',
    features: [
      'Everything in Free',
      'Every week of the 4-Week Plan and Gym Split',
      'Every workout + video demos',
      'Every recipe and meal-prep plan',
      // The Daniel Fast itself is free for everyone, so it isn't listed as a paid feature.
      'All guided plans, including all 4 weeks of every meal plan',
      'Cancel anytime',
    ],
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '$47.99',
    period: 'per year',
    note: 'Works out to $4.00/month — save 33%',
    features: ['Everything in Monthly', 'Save 33% vs. monthly', 'Cancel anytime'],
  },
];

export const isPaid = (plan: PlanId) => plan !== 'free';
