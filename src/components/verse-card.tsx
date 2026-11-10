import { Cross, HandHeart } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { IconText } from '@/components/icon';
import { Button, Card, Eyebrow } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Type } from '@/constants/theme';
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
      <ThemedText type="smallBold" style={{ color: theme.accentAlt }}>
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
  // The verse reads as the card's title, set in italics like a quote.
  text: { ...Type.cardTitle, lineHeight: 26, fontWeight: 600, fontStyle: 'italic' },
});
