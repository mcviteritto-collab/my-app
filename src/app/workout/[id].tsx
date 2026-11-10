import { router, useLocalSearchParams } from 'expo-router';

import { Button, Heading, Screen } from '@/components/kit';
import { WorkoutPlayer } from '@/components/workout-player';
import { sessionById } from '@/lib/today';

export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = sessionById(id);

  if (!session) {
    return (
      <Screen>
        <Heading title="Workout not found" />
        <Button title="Back to workouts" onPress={() => router.back()} />
      </Screen>
    );
  }
  return <WorkoutPlayer session={session} />;
}
