import { router } from 'expo-router';

import { Badge, HeroCard } from '@/components/kit';
import { useSession } from '@/context/session';
import { planCalorieLabel, type MealPrepPlan } from '@/data/meals';
import { canUse } from '@/lib/progress';

const FOR_WHO = { her: '🌸 For women', him: '💪 For men' } as const;

/** A ready-made meal plan, as listed on the Meals tab and the Women's fitness page. */
export function PlanCard({ plan }: { plan: MealPrepPlan }) {
  const { profile } = useSession();
  const goal = profile.answers?.goal;
  const locked = !canUse(plan, profile);
  return (
    <HeroCard
      goal={plan.goals[0]}
      emoji={plan.emoji}
      eyebrow={`${plan.weeks.length} weekly menus · ${planCalorieLabel(plan)}${locked ? ' · 🔒 Plus' : ''}`}
      title={plan.title}
      meta={plan.summary}
      onPress={() => router.push({ pathname: '/meal/[id]', params: { id: plan.id } })}>
      {plan.forWho && <Badge>{FOR_WHO[plan.forWho]}</Badge>}
      {goal && plan.goals.includes(goal) && <Badge>⭐ Fits your goal</Badge>}
    </HeroCard>
  );
}
