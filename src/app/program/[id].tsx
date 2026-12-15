import { router, useLocalSearchParams } from 'expo-router';

import { Button, Heading, Screen } from '@/components/kit';
import { WorkoutPlayer } from '@/components/workout-player';
import { sessionById } from '@/lib/today';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

// Gym Split days use the same player as every other workout.
export default function ProgramDayDetail() {
  useMarkInteractive();
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = sessionById(id);

  if (!session) {
    return (
      <Screen>
        <Heading title="Workout not found" />
        <Button title="Back to the program" onPress={() => router.back()} />
      </Screen>
    );
  }
  return <WorkoutPlayer session={session} />;
}
