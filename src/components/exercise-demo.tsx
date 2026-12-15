import { useVideoPlayer, VideoView } from 'expo-video';
import LottieView from 'lottie-react-native';
import { StyleSheet, View } from 'react-native';

import { ExerciseFigure } from '@/components/exercise-figure';
import { MuscleDemoView } from '@/components/muscle-demo';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, Spacing, Type } from '@/constants/theme';
import type { ExerciseDemoSource } from '@/data/exercise-demos';
import { useTheme } from '@/hooks/use-theme';

/** An animated trainer showing the move, playing on a silent loop right in the workout. */
export function ExerciseDemo({ demo, name, amount }: { demo: ExerciseDemoSource; name: string; amount?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: theme.backgroundElement }]}>
      {demo.kind === 'glow' ? (
        <MuscleDemoView demo={demo.demo} name={name} amount={amount} />
      ) : demo.kind === 'figure' ? (
        <View accessible accessibilityRole="image" accessibilityLabel={`Animated demo of ${name}`}>
          <ExerciseFigure move={demo.move} />
        </View>
      ) : demo.kind === 'lottie' ? (
        // LottieView has no screen-reader label of its own, so the wrapper carries it.
        <View accessible accessibilityRole="image" accessibilityLabel={`Animated demo of ${name}`}>
          <LottieView source={demo.source} autoPlay loop resizeMode="contain" style={styles.media} />
        </View>
      ) : (
        <VideoDemo source={demo.source} name={name} />
      )}
      <ThemedText type="caption" themeColor="textSecondary" style={styles.caption}>
        {name} · watch a few reps, then match the form
      </ThemedText>
      {demo.sample && (
        <ThemedText type="caption" style={[styles.caption, styles.sample, { color: theme.accentAlt }]}>
          Sample animation by Vector Fitness Exercises · for testing only
        </ThemedText>
      )}
    </View>
  );
}

/** Its own component so the video player hook only runs for video demos. */
function VideoDemo({ source, name }: { source: number; name: string }) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <VideoView
      player={player}
      style={styles.media}
      contentFit="contain"
      nativeControls={false}
      accessibilityLabel={`Animated demo of ${name}`}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: CardRadius, overflow: 'hidden', paddingBottom: Spacing.two },
  media: { width: '100%', aspectRatio: 1 },
  caption: { paddingHorizontal: Spacing.three, textAlign: 'center' },
  sample: Type.fine,
});
