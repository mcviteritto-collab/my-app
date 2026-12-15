import { StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

/**
 * Shown in place of the app when a render error reaches the root error boundary.
 * Kept to plain React Native pieces so it can't fail the same way the app just did.
 */
export function ErrorFallback() {
  return (
    <View style={styles.page}>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.body}>We’ve been notified. Please close Faith for Fitness and open it again.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: Colors.dark.background,
  },
  title: { color: Colors.dark.text, fontSize: 22, fontWeight: '700', marginBottom: Spacing.two, textAlign: 'center' },
  body: { color: Colors.dark.text, opacity: 0.7, fontSize: 16, textAlign: 'center' },
});
