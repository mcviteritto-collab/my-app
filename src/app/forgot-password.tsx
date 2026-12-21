import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { Button, Field, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';

/**
 * Forgot password, in two steps on one screen: type your email and we send a code, then type the
 * code with a new password. Saving it logs you in, and the root layout moves you on from here.
 */
export default function ForgotPassword() {
  const { sendPasswordReset, resetPassword, cancelPasswordReset } = useSession();
  const theme = useTheme();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // A ref (not just `busy`) so the keyboard's Return and a quick button tap can't both start a request.
  const inFlight = useRef(false);
  // Leaving after the code was checked but before a new password was saved drops that half-done login.
  const finished = useRef(false);
  useEffect(
    () => () => {
      if (!finished.current) cancelPasswordReset();
    },
    // Only on leaving the screen. cancelPasswordReset reads storage, not render state, so the first one is fine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const run = async (task: () => Promise<void>) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      await task();
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      const err = await sendPasswordReset(email);
      if (err) {
        setError(err);
        return;
      }
      setNotice(`If there’s an account for ${email.trim().toLowerCase()}, a code is on its way. It can take a minute.`);
      setStep('code');
    });

  const save = () =>
    run(async () => {
      const err = await resetPassword(email, code, password);
      if (err) setError(err);
      else finished.current = true;
    });

  const useDifferentEmail = () => {
    cancelPasswordReset();
    setStep('email');
    setCode('');
    setPassword('');
    setNotice(null);
    setError(null);
  };

  return (
    <Screen>
      {step === 'email' ? (
        <>
          <ThemedText themeColor="textSecondary">
            Enter the email you signed up with and we’ll send you a code to set a new password.
          </ThemedText>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            placeholder="you@example.com"
            onSubmitEditing={sendCode}
          />
          {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
          <Button title={busy ? 'Please wait…' : 'Send code'} onPress={sendCode} disabled={busy} />
        </>
      ) : (
        <>
          {notice && <ThemedText themeColor="textSecondary">{notice}</ThemedText>}
          <Field
            label="Code from the email"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            placeholder="123456"
          />
          <Field
            label="New password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            placeholder="At least 8 characters"
            onSubmitEditing={save}
          />
          {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
          <Button title={busy ? 'Please wait…' : 'Save and log in'} onPress={save} disabled={busy} />
          <Button title="Send a new code" variant="ghost" onPress={sendCode} disabled={busy} />
          <Button title="Use a different email" variant="ghost" onPress={useDifferentEmail} disabled={busy} />
        </>
      )}

      <Button title="Back to log in" variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))}
        disabled={busy}
      />
    </Screen>
  );
}
