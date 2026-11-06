import { useVideoPlayer, VideoView } from 'expo-video';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CardRadius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** An animated trainer showing the move, playing on a silent loop right in the workout. */
export function ExerciseDemo({ source, name }: { source: number; name: string }) {
  const theme = useTheme();
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  return (
    <View style={[styles.wrap, { backgroundColor: theme.backgroundElement }]}>
      <VideoView
        player={player}
        style={styles.video}
        contentFit="contain"
        nativeControls={false}
        accessibilityLabel={`Animated demo of ${name}`}
      />
      <ThemedText type="caption" themeColor="textSecondary" style={styles.caption}>
        {name} · watch a few reps, then match the form
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: CardRadius, overflow: 'hidden', paddingBottom: Spacing.two },
  video: { width: '100%', aspectRatio: 1 },
  caption: { paddingHorizontal: Spacing.three, textAlign: 'center' },
});
