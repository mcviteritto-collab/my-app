import { openBrowserAsync } from 'expo-web-browser';
import { Pressable, StyleSheet } from 'react-native';

import { Card, Disclaimer, Eyebrow, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { PressedOpacity } from '@/constants/theme';

import { HOW_WE_COUNT, NUTRITION_SOURCES } from '@/data/nutrition-sources';
import { useTheme } from '@/hooks/use-theme';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

/** "About our nutrition": how the numbers are counted, and every source behind them. */
export default function NutritionSources() {
  useMarkInteractive();
  const theme = useTheme();
  return (
    <Screen>
      {HOW_WE_COUNT.map((h) => (
        <Card key={h.title}>
          <ThemedText type="cardTitle">{h.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {h.body}
          </ThemedText>
        </Card>
      ))}

      <Eyebrow>📚 Our sources</Eyebrow>
      {NUTRITION_SOURCES.map((s) => (
        <Pressable
          key={s.id}
          accessibilityRole="link"
          onPress={() => openBrowserAsync(s.url)}
          style={({ pressed }) => pressed && styles.pressed}>
          <Card>
            <ThemedText type="smallBold" style={{ color: theme.accent }}>
              {s.title} ›
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {s.by}
            </ThemedText>
            <ThemedText type="small">{s.usedFor}</ThemedText>
          </Card>
        </Pressable>
      ))}
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: PressedOpacity },
});
