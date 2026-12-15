import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PressedOpacity, Spacing } from '@/constants/theme';

/** A tappable checklist line. */
export function CheckRow({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <ThemedText style={styles.box}>{checked ? '✅' : '⬜'}</ThemedText>
      <View style={styles.flex}>
        <ThemedText
          type="small"
          themeColor={checked ? 'textSecondary' : 'text'}
          style={checked && styles.struck}>
          {label}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.two, paddingVertical: Spacing.one },
  box: { fontSize: 18, lineHeight: 22 },
  flex: { flex: 1 },
  struck: { textDecorationLine: 'line-through' },
  pressed: { opacity: PressedOpacity },
});
