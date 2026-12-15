import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { DisplayFont, PressedOpacity, Spacing } from '@/constants/theme';
import { MUSCLE_VIEWS, type MuscleDemo, type MuscleView } from '@/data/muscle-demos';
import { useTheme } from '@/hooks/use-theme';

const VIEW_NAMES: Record<MuscleView, string> = { front: 'Front', side: 'Side', back: 'Back' };

/**
 * The 3D trainer with the worked muscles glowing. A row of small body maps on top switches the
 * camera angle; the sets and reps sit in the corner of the video.
 */
export function MuscleDemoView({ demo, name, amount }: { demo: MuscleDemo; name: string; amount?: string }) {
  const theme = useTheme();
  const [view, setView] = useState<MuscleView>(demo.start);
  return (
    <View>
      <View style={styles.picker} accessibilityRole="tablist">
        {MUSCLE_VIEWS.map((v) => {
          const on = v === view;
          return (
            <Pressable
              key={v}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${VIEW_NAMES[v]} view`}
              onPress={() => setView(v)}
              style={({ pressed }) => [styles.chipWrap, pressed && { opacity: PressedOpacity }]}>
              <View
                style={[
                  styles.chip,
                  { borderColor: on ? theme.accent : theme.border, backgroundColor: theme.background },
                  on && { shadowColor: theme.accent, shadowOpacity: 0.6, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
                ]}>
                <Image source={demo.views[v].still} style={[styles.still, !on && styles.dim]} contentFit="cover" />
              </View>
              <ThemedText type="label" style={[styles.chipLabel, { color: on ? theme.text : theme.textSecondary }]}>
                {VIEW_NAMES[v]}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
      <View>
        {/* A new player for each angle, so switching starts that angle's loop cleanly. */}
        <GlowVideo key={view} source={demo.views[view].video} label={`${name}, ${VIEW_NAMES[view].toLowerCase()} view, ${demo.muscles.join(', ')} highlighted`} />
        {amount ? (
          <ThemedText style={[styles.amount, { color: theme.textSecondary }]} accessibilityLabel={amount}>
            {amount}
          </ThemedText>
        ) : null}
      </View>
      <View style={styles.muscles}>
        {demo.muscles.map((m, i) => (
          <View
            key={m}
            style={[styles.tag, { backgroundColor: i === 0 ? theme.accentSoft : theme.background, borderColor: i === 0 ? theme.accent : theme.border }]}>
            <ThemedText type="fine" style={{ color: i === 0 ? theme.accent : theme.textSecondary }}>
              {m}
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

function GlowVideo({ source, label }: { source: number; label: string }) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return <VideoView player={player} style={styles.media} contentFit="contain" nativeControls={false} accessibilityLabel={label} />;
}

const styles = StyleSheet.create({
  picker: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.two, paddingTop: Spacing.three, paddingHorizontal: Spacing.three },
  chipWrap: { alignItems: 'center', gap: Spacing.one, flex: 1, maxWidth: 104 },
  chip: { width: '100%', aspectRatio: 1.25, borderRadius: 12, borderWidth: 1.5, overflow: 'hidden' },
  still: { width: '100%', height: '100%' },
  dim: { opacity: 0.45 },
  chipLabel: { fontSize: 11 },
  media: { width: '100%', aspectRatio: 1 },
  amount: { position: 'absolute', left: Spacing.three, bottom: Spacing.two, fontFamily: DisplayFont, fontSize: 34, lineHeight: 38, letterSpacing: 0.5, opacity: 0.8 },
  muscles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.one, paddingHorizontal: Spacing.three, paddingBottom: Spacing.two },
  tag: { borderRadius: 999, borderWidth: 1, paddingHorizontal: Spacing.two, paddingVertical: 2 },
});
