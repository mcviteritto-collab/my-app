import { useFonts } from 'expo-font';
import { Observe, ObserveRoot } from 'expo-observe';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Celebration } from '@/components/celebration';
import { ErrorFallback } from '@/components/error-fallback';
import { PurchaseSync } from '@/components/purchase-sync';
import { ReminderSync } from '@/components/reminder-card';
import { WatchSync } from '@/components/watch-sync';
import { ThemedText } from '@/components/themed-text';
import { Colors, DisplayFont, ScreenGlow, Type } from '@/constants/theme';
import { SessionProvider, useSession } from '@/context/session';

SplashScreen.preventAutoHideAsync();

// Expo Observe: per-screen render and interactive times from Expo Router. Keep every option in this
// one call — each call replaces the whole configuration — and keep it here, before any screen mounts.
// Invite codes in friend links are left out of the exported metrics.
Observe.configure({
  integrations: { 'expo-router': { filteredParams: ['code'] } },
});

// Dark navigation chrome (headers, modals) to match the always-dark app theme.
const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.dark.background,
    card: Colors.dark.background,
    primary: Colors.dark.accent,
    border: Colors.dark.border,
  },
};

// The root error boundary records render errors with their component stack and shows the fallback.
export default function RootLayout() {
  return (
    <ObserveRoot errorBoundaryFallback={<ErrorFallback />}>
      <AppRoot />
    </ObserveRoot>
  );
}

function AppRoot() {
  // The condensed headline face. The splash screen stays up until it is ready (or fails, and the
  // system font is used instead), so headlines never jump from one font to another.
  const [fontsLoaded, fontError] = useFonts({ [DisplayFont]: require('../../assets/fonts/Anton-Regular.ttf') });
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="light" />
      <SessionProvider>
        <AnimatedSplashOverlay />
        <ReminderSync />
        <PurchaseSync />
        <WatchSync />
        <RootNavigator />
        <Celebration />
      </SessionProvider>
    </ThemeProvider>
  );
}

// Which screens exist depends on where the user is: signed out → onboarding quiz → the main app.
function RootNavigator() {
  const { user, profile } = useSession();
  const signedIn = !!user;
  const onboarded = !!profile.answers;
  // Where this user belongs. Every group redirects here when it's closed to them; without it,
  // Expo Router falls back to the first open screen it finds, which sent new users to Terms
  // with no way out (App Review rejection, guideline 2.1).
  const home = !signedIn ? '/welcome' : onboarded ? '/' : '/onboarding';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerShadowVisible: false,
        headerTintColor: Colors.dark.text,
        // The bar takes the color of the top of each page's glow, so bar and page meet with no seam.
        headerStyle: { backgroundColor: ScreenGlow.colors[0] },
        // Titles in the same condensed all-caps face as the page headings on the tabs.
        headerTitle: ({ children }) => (
          <ThemedText numberOfLines={1} style={Type.headerTitle}>
            {children}
          </ThemedText>
        ),
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Protected guard={!signedIn} redirectTo={home}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="sign-up" options={{ headerShown: true, title: 'Create account' }} />
        <Stack.Screen name="sign-in" options={{ headerShown: true, title: 'Log in' }} />
        <Stack.Screen name="forgot-password" options={{ headerShown: true, title: 'Reset password' }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && !onboarded} redirectTo={home}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && onboarded} redirectTo={home}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="workout/[id]" options={{ headerShown: true, title: 'Workout' }} />
        <Stack.Screen name="gym-split" options={{ headerShown: true, title: 'Gym Split' }} />
        <Stack.Screen name="quick-plan" options={{ headerShown: true, title: '4-Week Plan' }} />
        <Stack.Screen name="program/[id]" options={{ headerShown: true, title: 'Workout' }} />
        <Stack.Screen name="meal/[id]" options={{ headerShown: true, title: 'Meal plan' }} />
        <Stack.Screen name="recipe/[id]" options={{ headerShown: true, title: 'Recipe' }} />
        <Stack.Screen name="meal-prep/choose" options={{ headerShown: true, title: 'Choose a recipe' }} />
        <Stack.Screen name="meal-prep/groceries" options={{ headerShown: true, title: 'Grocery list' }} />
        <Stack.Screen name="meal-prep/cook" options={{ headerShown: true, title: 'Prep day' }} />
        <Stack.Screen name="reminders" options={{ headerShown: true, title: 'Reminders' }} />
        <Stack.Screen name="add-food" options={{ headerShown: true, title: 'Add food' }} />
        <Stack.Screen name="plans" options={{ presentation: 'modal', headerShown: true, title: 'Plans' }} />
        <Stack.Screen name="edit-answers" options={{ headerShown: true, title: 'Update my answers' }} />
        <Stack.Screen name="friend/[code]" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="targets" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="nutrition-sources" options={{ headerShown: true, title: 'About our nutrition' }} />
        <Stack.Screen name="women" options={{ headerShown: true, title: 'Women’s fitness' }} />
        <Stack.Screen name="her-program" options={{ headerShown: true, title: 'Her Strength' }} />
        <Stack.Screen name="tracking" options={{ headerShown: true, title: '' }} />
      </Stack.Protected>

      {/* Legal pages open from anywhere, signed in or not. They show their own big heading, so the bar has no title. */}
      <Stack.Screen name="terms" options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="privacy" options={{ headerShown: true, title: '' }} />
    </Stack>
  );
}
