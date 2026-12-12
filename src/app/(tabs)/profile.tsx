import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';

import { HealthCard } from '@/components/health-card';
import { Button, Card, Heading, Screen } from '@/components/kit';
import { LegalCard } from '@/components/legal-card';
import { ReminderCard } from '@/components/reminder-card';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { PLANS } from '@/data/plans';
import { useTheme } from '@/hooks/use-theme';
import { CLOUD } from '@/lib/supabase';

// Each store's app may only name its own store (App Store guideline 2.3.10).
const STORE_NAME = Platform.OS === 'android' ? 'Google Play' : 'App Store';

export default function Profile() {
  const { user, profile, signOut, deleteAccount } = useSession();
  const plan = PLANS.find((p) => p.id === profile.plan) ?? PLANS[0];
  // Two taps to delete, so nobody loses everything by accident. (Alert.alert doesn't work on web.)
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const theme = useTheme();

  const runDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    const err = await deleteAccount();
    // On success the app moves to the welcome screen; only an error needs showing here.
    if (err) {
      setDeleteError(err);
      setDeleting(false);
    }
  };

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

      <ReminderCard />
      <HealthCard />

      <Button title="Update my fitness answers" variant="secondary" onPress={() => router.push('/edit-answers')} />
      <LegalCard />
      <Button title="Log out" variant="ghost" onPress={signOut} />

      {confirmDelete ? (
        <Card>
          <ThemedText type="smallBold">Delete your account?</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {CLOUD
              ? 'This erases your login, workouts, streak, goals, meal prep, weigh-ins, friends and cheers from our server and this phone.'
              : 'This erases your login, workouts, streak, goals, meal prep and weigh-ins from this phone.'}{' '}
            It can’t be undone. A paid plan must be canceled separately in your {STORE_NAME} settings.
          </ThemedText>
          {deleteError && <ThemedText style={{ color: theme.danger }}>{deleteError}</ThemedText>}
          <Button title={deleting ? 'Deleting…' : 'Yes, delete everything'} onPress={runDelete} disabled={deleting} />
          <Button title="Cancel" variant="secondary" onPress={() => setConfirmDelete(false)} />
        </Card>
      ) : (
        <Button title="Delete my account" variant="ghost" onPress={() => setConfirmDelete(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { fontSize: 26, lineHeight: 32, fontWeight: 700 },
});
