import { router } from 'expo-router';

import { Button, Card } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';

export function LockedCard({ what }: { what: string }) {
  return (
    <Card>
      <ThemedText type="smallBold">🔒 This {what} is part of Faith for Fitness Plus</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        From $4.00/month on the yearly plan, or $5.99 month to month. Cancel anytime.
      </ThemedText>
      <Button title="See plans" onPress={() => router.push('/plans')} />
    </Card>
  );
}
