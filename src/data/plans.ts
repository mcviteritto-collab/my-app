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
    features: ['3 beginner workouts with video demos', 'Starter meal-prep plan with grocery list', 'Goal tracking'],
  },
  {
    id: 'monthly',
    name: 'Monthly',
    price: '$5.99',
    period: 'per month',
    note: 'Cancel anytime',
    features: ['Every workout + video demos', 'Every recipe & meal-prep plan', 'Goal tracking'],
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '$47.99',
    period: 'per year',
    note: 'Works out to $4.00/month — save 33%',
    features: ['Everything in Monthly', 'Best value if you stick with it'],
  },
];

export const isPaid = (plan: PlanId) => plan !== 'free';
