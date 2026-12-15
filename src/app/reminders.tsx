import { StyleSheet, View } from 'react-native';

import { Card, Eyebrow, Screen } from '@/components/kit';
import { ReminderCard } from '@/components/reminder-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

/** What the reminders say, so users know what they're signing up for. */
const EXAMPLES = [
  { when: 'Trained yesterday', title: '🔥 Keep the fire going', body: 'Show up again today and keep your Grace Streak growing.' },
  { when: '5 days off', title: '💪 It’s been 5 days', body: 'Let’s get back in the groove. A short workout today puts you back on track.' },
  { when: '12 days off', title: '⏰ Almost 2 weeks since your last workout', body: 'Let’s get back into the groove and hit your goal. Today’s the day!' },
  { when: '2+ weeks off', title: '🙏 His mercies are new every morning', body: 'Lamentations 3:22–23. Start fresh today: one workout is all it takes.' },
];

export default function Reminders() {
  useMarkInteractive();
  return (
    <Screen>
      <ReminderCard />

      <Eyebrow>What you’ll get</Eyebrow>
      <ThemedText type="small" themeColor="textSecondary">
        One nudge a day, only on days you haven’t worked out yet. It gets more motivating the longer it’s been.
      </ThemedText>
      {EXAMPLES.map((e) => (
        <Card key={e.when}>
          <Eyebrow>{e.when}</Eyebrow>
          <View style={styles.note}>
            <ThemedText type="smallBold">{e.title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {e.body}
            </ThemedText>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { gap: Spacing.half },
});
