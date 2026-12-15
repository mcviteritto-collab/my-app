import { Cross } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Choice, Eyebrow, Field, Heading, ProgressBar, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { FAITH_GOALS } from '@/data/faith';
import { goalById } from '@/data/goals';
import { useTheme } from '@/hooks/use-theme';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function Goals() {
  useMarkInteractive();
  const { profile, bumpGoal, removeGoal, addGoal } = useSession();
  const theme = useTheme();
  const main = profile.answers ? goalById(profile.answers.goal) : null;
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');
  const [error, setError] = useState<string | null>(null);
  const faithIdeas = FAITH_GOALS.filter((f) => !profile.goals.some((g) => g.title === f.title));

  const save = () => {
    const n = Number(target);
    if (!title.trim() || !Number.isInteger(n) || n < 1) {
      setError('Add a name and a whole number target, like 10.');
      return;
    }
    addGoal({ title: title.trim(), target: n, unit: unit.trim() || 'times' });
    setTitle('');
    setTarget('');
    setUnit('');
    setError(null);
    setAdding(false);
  };

  return (
    <Screen tabs>
      <Heading title="Your goals" subtitle="Small wins add up. Tap + each time you hit one." />

      {main && (
        <Card style={{ backgroundColor: theme.accentSoft }}>
          <ThemedText type="small">Main goal</ThemedText>
          <ThemedText style={styles.mainGoal}>
            {main.emoji} {main.title}
          </ThemedText>
          <ThemedText type="small">{main.blurb}</ThemedText>
        </Card>
      )}

      {profile.goals.map((g) => {
        const complete = g.progress >= g.target;
        return (
          <Card key={g.id}>
            <ThemedText type="rowTitle">
              {complete ? '✅ ' : ''}
              {g.title}
            </ThemedText>
            <ProgressBar value={g.progress / g.target} />
            <View style={styles.row}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
                {g.progress} / {g.target} {g.unit}
              </ThemedText>
              <View style={styles.smallBtn}>
                <Button title="−" variant="secondary" onPress={() => bumpGoal(g.id, -1)} />
              </View>
              <View style={styles.smallBtn}>
                <Button title="+" onPress={() => bumpGoal(g.id, 1)} />
              </View>
            </View>
            <Button title="Remove" variant="ghost" onPress={() => removeGoal(g.id)} />
          </Card>
        );
      })}

      {faithIdeas.length > 0 && (
        <Card>
          <Eyebrow icon={Cross}>Faith goals</Eyebrow>
          <ThemedText type="small" themeColor="textSecondary">
            Grow your spirit alongside your strength. Tap to add.
          </ThemedText>
          {faithIdeas.map((g) => (
            <Choice
              key={g.title}
              label={`+ ${g.title}`}
              detail={`${g.target} ${g.unit}`}
              selected={false}
              onPress={() => addGoal(g)}
            />
          ))}
        </Card>
      )}

      {adding ? (
        <Card>
          <Field label="Goal" value={title} onChangeText={setTitle} placeholder="e.g. Eat a vegetable at dinner" />
          <Field label="Target" value={target} onChangeText={setTarget} keyboardType="number-pad" placeholder="10" />
          <Field label="Counted in" value={unit} onChangeText={setUnit} placeholder="days" />
          {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
          <Button title="Save goal" onPress={save} />
          <Button title="Cancel" variant="ghost" onPress={() => setAdding(false)} />
        </Card>
      ) : (
        <Button title="+ Add a goal" variant="secondary" onPress={() => setAdding(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  mainGoal: { ...Type.screenTitle, fontSize: 28, lineHeight: 34 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
  smallBtn: { width: 56 },
});
