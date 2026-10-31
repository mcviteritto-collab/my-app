import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { HealthCard } from '@/components/health-card';
import { Button, Card, Heading, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { PLANS } from '@/data/plans';

export default function Profile() {
  const { user, profile, signOut } = useSession();
  const plan = PLANS.find((p) => p.id === profile.plan) ?? PLANS[0];

  return (
    <Screen tabs>
      <Heading title={user?.name ?? 'Profile'} subtitle={user?.email} />

      <Card>
        <ThemedText type="small" themeColor="textSecondary">
          Workouts completed
        </ThemedText>
        <ThemedText style={styles.big}>{profile.completed.length} 💪</ThemedText>
      </Card>

      <Card>
        <ThemedText type="small" themeColor="textSecondary">
          Your plan
        </ThemedText>
        <ThemedText style={styles.big}>{plan.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {plan.price} {plan.period}
        </ThemedText>
        <Button
          title={profile.plan === 'free' ? 'See plans' : 'Change plan'}
          variant="secondary"
          onPress={() => router.push('/plans')}
        />
      </Card>

      <HealthCard />

      <Button title="Update my fitness answers" variant="secondary" onPress={() => router.push('/edit-answers')} />
      <Button title="Log out" variant="ghost" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { fontSize: 26, lineHeight: 32, fontWeight: 700 },
});
