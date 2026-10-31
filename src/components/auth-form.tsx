import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Field, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';

/** Shared form for sign-up and sign-in. The root layout moves the user on once the session starts. */
export function AuthForm({ mode }: { mode: 'sign-up' | 'sign-in' }) {
  const { signUp, signIn } = useSession();
  const theme = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isSignUp = mode === 'sign-up';

  const submit = async () => {
    setBusy(true);
    setError(null);
    const err = isSignUp ? await signUp(name, email, password) : await signIn(email, password);
    setBusy(false);
    if (err) setError(err);
  };

  return (
    <Screen>
      <ThemedText themeColor="textSecondary">
        {isSignUp ? 'Free to start. No card needed.' : 'Welcome back! Let’s keep going.'}
      </ThemedText>

      {isSignUp && (
        <Field label="First name" value={name} onChangeText={setName} autoComplete="given-name" placeholder="Alex" />
      )}
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        placeholder={isSignUp ? 'At least 8 characters' : ''}
        onSubmitEditing={submit}
      />

      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}

      <Button title={busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Log in'} onPress={submit} disabled={busy} />
      <Button
        title={isSignUp ? 'I already have an account' : 'New here? Create an account'}
        variant="ghost"
        onPress={() => router.replace(isSignUp ? '/sign-in' : '/sign-up')}
      />
    </Screen>
  );
}
