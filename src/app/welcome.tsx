import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Eyebrow, HeroCard, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

const POINTS = [
  { emoji: '🏃', title: 'Workouts that fit you', text: 'Matched to your level, time and equipment — with video demos.' },
  { emoji: '🥗', title: 'Real meal prep', text: 'Recipes, auto grocery lists and a prep-day checklist.' },
  { emoji: '✝️', title: 'Faith every day', text: 'A daily verse, prayer after workouts, and faith goals.' },
  { emoji: '🎯', title: 'Goals you can track', text: 'Small weekly wins that add up.' },
];

export default function Welcome() {
  return (
    <Screen>
      <View style={styles.brandRow}>
        <Image source={require('@/assets/images/brand/logo-mark.png')} style={styles.logo} contentFit="contain" />
        <ThemedText style={styles.brand}>FAITH FOR FITNESS</ThemedText>
      </View>

      <HeroCard
        goal="get-active"
        emoji="💪"
        eyebrow="Faith + fitness for beginners"
        title={'Strong in body.\nStrong in spirit.'}
        meta="A plan made for you in under a minute — with daily scripture to keep you going."
        tall
      />

      <View style={styles.points}>
        {POINTS.map((p) => (
          <View key={p.title} style={styles.point}>
            <ThemedText style={styles.pointEmoji}>{p.emoji}</ThemedText>
            <View style={styles.flex}>
              <Eyebrow>{p.title}</Eyebrow>
              <ThemedText type="small">{p.text}</ThemedText>
            </View>
          </View>
        ))}
      </View>

      <Button title="Get started — it’s free" onPress={() => router.push('/sign-up')} />
      <Button title="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: Spacing.two },
  logo: { width: 40, height: 40 },
  brand: { fontSize: 16, lineHeight: 22, fontWeight: 900, letterSpacing: 2 },
  points: { gap: Spacing.three, paddingVertical: Spacing.two },
  point: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  pointEmoji: { fontSize: 28, lineHeight: 34 },
  flex: { flex: 1, gap: 2 },
});
