import { Link, router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button, Field, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';
import { CLOUD } from '@/lib/supabase';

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

  // A ref (not just `busy`) so the keyboard's Return and a quick button tap can't both start a request.
  const inFlight = useRef(false);

  const submit = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      const err = isSignUp ? await signUp(name, email, password) : await signIn(email, password);
      if (err) setError(err);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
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
      {!isSignUp && (
        <Link href="/forgot-password" style={[styles.link, styles.forgot, { color: theme.accent }]}>
          Forgot password?
        </Link>
      )}

      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
      {CLOUD && !isSignUp && (
        <ThemedText type="caption" themeColor="textSecondary">
          Made your account before accounts moved online? Log in with the same email and password and your progress
          comes with you.
        </ThemedText>
      )}

      <Button title={busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Log in'} onPress={submit} disabled={busy} />
      {isSignUp && (
        // Agreeing by signing up ("sign-in-wrap"): the terms are shown, linked, and right next to the button.
        <ThemedText type="caption" themeColor="textSecondary" style={styles.agree}>
          By creating an account, you agree to our{' '}
          <Link href="/terms" style={[styles.link, { color: theme.accent }]}>
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" style={[styles.link, { color: theme.accent }]}>
            Privacy Policy
          </Link>
          .
        </ThemedText>
      )}
      <Button
        title={isSignUp ? 'I already have an account' : 'New here? Create an account'}
        variant="ghost"
        onPress={() => router.replace(isSignUp ? '/sign-in' : '/sign-up')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  agree: { textAlign: 'center' },
  link: { fontWeight: 700, textDecorationLine: 'underline' },
  forgot: { alignSelf: 'flex-end', fontSize: 15, paddingVertical: 4 },
});
