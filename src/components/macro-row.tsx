import { StyleSheet, View } from 'react-native';

import { ProgressBar } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import type { Macros } from '@/lib/nutrition';

const fmt = (x: number) => Math.round(x).toLocaleString();

/** Calories, protein, carbs and fat side by side. */
export function MacroRow({ macros, compact = false }: { macros: Macros; compact?: boolean }) {
  const cells = [
    { label: 'cal', value: fmt(macros.calories) },
    { label: 'protein', value: `${fmt(macros.protein)}g` },
    { label: 'carbs', value: `${fmt(macros.carbs)}g` },
    { label: 'fat', value: `${fmt(macros.fat)}g` },
  ];
  return (
    <View style={styles.row}>
      {cells.map((c) => (
        <View key={c.label} style={styles.cell}>
          <ThemedText style={compact ? styles.small : styles.big}>{c.value}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
            {c.label}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

/** "820 of 1,600" with a bar, for each of the day's targets. */
export function MacroProgress({ eaten, target }: { eaten: Macros; target: Macros }) {
  const rows = [
    { label: 'Calories', eaten: eaten.calories, target: target.calories, unit: '' },
    { label: 'Protein', eaten: eaten.protein, target: target.protein, unit: 'g' },
    { label: 'Carbs', eaten: eaten.carbs, target: target.carbs, unit: 'g' },
    { label: 'Fat', eaten: eaten.fat, target: target.fat, unit: 'g' },
  ];
  return (
    <View style={styles.progress}>
      {rows.map((r) => (
        <View key={r.label} style={styles.progressRow}>
          <View style={styles.progressText}>
            <ThemedText type="smallBold">{r.label}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.tabular}>
              {fmt(r.eaten)}
              {r.unit} of {fmt(r.target)}
              {r.unit} · {fmt(Math.max(0, r.target - r.eaten))}
              {r.unit} left
            </ThemedText>
          </View>
          <ProgressBar value={r.target ? r.eaten / r.target : 0} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  cell: { flex: 1, alignItems: 'center' },
  big: { ...Type.screenTitle, fontVariant: ['tabular-nums'] },
  small: { fontSize: 18, lineHeight: 24, fontWeight: 800, fontVariant: ['tabular-nums'] },
  label: { fontSize: 12, lineHeight: 16 },
  progress: { gap: Spacing.two },
  progressRow: { gap: 4 },
  progressText: { flexDirection: 'row', justifyContent: 'space-between' },
  tabular: { fontVariant: ['tabular-nums'] },
});
