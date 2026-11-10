import { StyleSheet, View } from 'react-native';

import { Card, Heading, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import legal from '@/data/legal.json';

type Doc = (typeof legal)['privacy'];

/** Fills in the support email (shown as a reminder until one is set in legal.json). */
export function withEmail(text: string) {
  return text.replaceAll('{{SUPPORT_EMAIL}}', legal.supportEmail || '[support email coming soon]');
}

/**
 * Privacy Policy / Terms of Service. The text lives in src/data/legal.json, which also
 * builds the public web pages (scripts/build-legal.js), so both always match.
 */
export function LegalPage({ doc }: { doc: 'privacy' | 'terms' }) {
  const d: Doc = legal[doc];
  return (
    <Screen>
      <Heading title={d.title} subtitle={`Last updated ${legal.updated}`} />
      <ThemedText type="body">{d.intro}</ThemedText>
      {d.sections.map((s) => (
        <Card key={s.heading}>
          <ThemedText type="cardTitle">{s.heading}</ThemedText>
          <View style={styles.body}>
            {s.body.map((p) => (
              <ThemedText key={p} type="caption" themeColor={p.startsWith('•') ? 'text' : 'textSecondary'}>
                {withEmail(p)}
              </ThemedText>
            ))}
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: Spacing.two },
});
