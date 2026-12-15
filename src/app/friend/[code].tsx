import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { Button, Card, Heading, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { addFriend } from '@/lib/friends';
import { CLOUD } from '@/lib/supabase';
import { reportHandledError } from '@/lib/report-error';

/** Opens from an invite link (faithforfitness://friend/ABC234) and sends the friend request. */
export default function FriendInvite() {
  useMarkInteractive();
  const { code } = useLocalSearchParams<{ code: string }>();
  const [message, setMessage] = useState(CLOUD ? 'Adding your friend…' : 'Friends are coming soon.');

  useEffect(() => {
    if (!CLOUD) return;
    addFriend(String(code ?? ''))
      .then(setMessage)
      .catch((error: unknown) => {
        reportHandledError(error);
        setMessage('Can’t reach the server. Check your connection and try again.');
      });
  }, [code]);

  return (
    <Screen>
      <Heading title="Friend invite" />
      <Card>
        <ThemedText>{message}</ThemedText>
        <Button title="Go to Friends" onPress={() => router.replace('/friends')} />
      </Card>
    </Screen>
  );
}
