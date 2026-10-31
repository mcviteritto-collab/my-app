import { router } from 'expo-router';

import { Badge, HeroCard } from '@/components/kit';
import type { Workout } from '@/data/workouts';

const EQUIPMENT_LABEL = { none: 'No equipment', dumbbells: 'Dumbbells', gym: 'Gym' } as const;

export function WorkoutCard({ workout, locked, bestMatch }: { workout: Workout; locked: boolean; bestMatch?: boolean }) {
  return (
    <HeroCard
      goal={workout.goals[0]}
      emoji={workout.emoji}
      eyebrow={`${workout.level === 'brand-new' ? 'Beginner' : 'Next step'}${locked ? ' · 🔒 Plus' : ''}`}
      title={workout.title}
      meta={`${workout.minutes} min · ${EQUIPMENT_LABEL[workout.equipment]} · ${workout.exercises.length} moves`}
      onPress={() => router.push({ pathname: '/workout/[id]', params: { id: workout.id } })}>
      {bestMatch && <Badge>⭐ Best match</Badge>}
    </HeroCard>
  );
}
