import { Card, Heading, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';

/**
 * PLACEHOLDER legal page. Replace with the real Terms / Privacy Policy before launch:
 * Apple and Google both require working links to them on any subscription screen.
 */
export function LegalPage({ title, covers }: { title: string; covers: string }) {
  return (
    <Screen>
      <Heading title={title} />
      <Card>
        <ThemedText type="smallBold">Coming soon</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          The full {title} will be posted here before Faith for Fitness launches. It will cover {covers}
        </ThemedText>
      </Card>
    </Screen>
  );
}
