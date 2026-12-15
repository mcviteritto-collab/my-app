import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Button } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { Rise, WelcomeBackground, WelcomeLogo } from '@/components/welcome-intro';
import { Colors, DisplayFont, Spacing } from '@/constants/theme';

/**
 * The first screen a new user sees: a moving Faith for Fitness logo backdrop,
 * the logo building itself, the FAITH wordmark, and the two ways in.
 */
export default function Welcome() {
  useMarkInteractive();
  return (
    <View style={styles.page}>
      {/* A soft white light behind the logo, like a sunrise on a black sky. */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="welcomeLight" cx="50%" cy="38%" rx="75%" ry="42%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.16} />
            <Stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0.05} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#welcomeLight)" />
      </Svg>
      <WelcomeBackground />
      {/* Darkens the bottom so the buttons always read clearly over the moving lines. */}
      <LinearGradient
        colors={['rgba(7,7,7,0)', 'rgba(7,7,7,0.85)', Colors.dark.background]}
        locations={[0, 0.55, 1]}
        style={styles.bottomFade}
        pointerEvents="none"
      />

      <SafeAreaView edges={['top', 'bottom']} style={styles.flex}>
        <View style={styles.hero}>
          <WelcomeLogo size={104} />

          <Rise delay={1250} distance={22}>
            <ThemedText style={styles.wordmark} accessibilityRole="header" accessibilityLabel="Faith for Fitness">
              FAITH
            </ThemedText>
          </Rise>

          <Rise delay={1500}>
            <ThemedText style={styles.subMark}>FOR FITNESS</ThemedText>
          </Rise>

          <Rise delay={1750}>
            <ThemedText style={styles.tagline}>{'Strong in body.\nStrong in spirit.'}</ThemedText>
          </Rise>
        </View>

        <Rise delay={2000}>
          <View style={styles.actions}>
            <Button title="Get started — it’s free" onPress={() => router.push('/sign-up')} />
            <Button title="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
          </View>
        </Rise>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.dark.background, overflow: 'hidden' },
  flex: { flex: 1 },
  bottomFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 320 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, paddingHorizontal: Spacing.four },
  wordmark: {
    marginTop: Spacing.three,
    fontFamily: DisplayFont,
    fontSize: 92,
    lineHeight: 100,
    fontWeight: 400,
    letterSpacing: 4,
    color: Colors.dark.text,
    textAlign: 'center',
  },
  subMark: {
    marginTop: -Spacing.three,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: 900,
    letterSpacing: 10,
    color: Colors.dark.accent,
    textAlign: 'center',
  },
  tagline: {
    marginTop: Spacing.two,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: 600,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
  actions: { gap: Spacing.two, paddingHorizontal: Spacing.four, paddingBottom: Spacing.three },
});
