import { Cross, HandHeart } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { IconText } from '@/components/icon';
import { Button, Card, Eyebrow } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import type { Verse } from '@/data/faith';
import { useTheme } from '@/hooks/use-theme';
import { dayKey } from '@/lib/dates';

export function VerseCard({
  verse,
  label = 'Verse of the day',
  prayButton = false,
}: {
  verse: Verse;
  label?: string;
  /** Shows "I read & prayed today", which counts toward the Grace Streak. */
  prayButton?: boolean;
}) {
  const theme = useTheme();
  const { profile, logFaith } = useSession();
  const prayed = profile.faithDays.includes(dayKey(new Date()));
  return (
    <Card>
      <Eyebrow icon={Cross}>{label}</Eyebrow>
      <ThemedText style={styles.text}>“{verse.text}”</ThemedText>
      <ThemedText type="smallBold" style={{ color: theme.accent }}>
        {verse.ref} (KJV)
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {verse.reflection}
      </ThemedText>
      {prayButton &&
        (prayed ? (
          <IconText icon={HandHeart} type="smallBold" color={theme.accent}>
            Prayed today. It counts toward your streak.
          </IconText>
        ) : (
          <Button icon={HandHeart} title="I read & prayed today" variant="secondary" onPress={logFaith} />
        ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 18, lineHeight: 26, fontWeight: 600, fontStyle: 'italic' },
});
