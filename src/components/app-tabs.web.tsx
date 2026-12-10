import { Dumbbell, House, Target, User, Users, Utensils, type LucideIcon } from 'lucide-react-native';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';

import { CardRadius, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ICON_STROKE, IconSize } from './icon';
import { ThemedText } from './themed-text';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon={House}>Today</TabButton>
          </TabTrigger>
          <TabTrigger name="workouts" href="/workouts" asChild>
            <TabButton icon={Dumbbell}>Workouts</TabButton>
          </TabTrigger>
          <TabTrigger name="meals" href="/meals" asChild>
            <TabButton icon={Utensils}>Meals</TabButton>
          </TabTrigger>
          <TabTrigger name="goals" href="/goals" asChild>
            <TabButton icon={Target}>Goals</TabButton>
          </TabTrigger>
          <TabTrigger name="friends" href="/friends" asChild>
            <TabButton icon={Users}>Friends</TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon={User}>Profile</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

/** One tab: icon above a short label. Lime when active, muted gray otherwise. */
export function TabButton({ children, isFocused, ref, icon: Icon, ...props }: TabTriggerSlotProps & { icon: LucideIcon }) {
  const theme = useTheme();
  const color = isFocused ? theme.accent : theme.textSecondary;
  return (
    <Pressable
      {...props}
      // expo-router's slot ref type doesn't match Pressable's yet; the runtime value is the same
      ref={ref as ComponentProps<typeof Pressable>['ref']}
      accessibilityRole="tab"
      accessibilityState={{ selected: !!isFocused }}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
      <Icon size={IconSize.large} strokeWidth={ICON_STROKE} color={color} />
      <ThemedText numberOfLines={1} style={[styles.label, { color }]}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const theme = useTheme();
  return (
    <View {...props} style={styles.tabListContainer}>
      {/* A floating, nearly solid glass bar, so page content scrolling underneath doesn't show through. */}
      <View style={[styles.innerContainer, { backgroundColor: 'rgba(18,18,18,0.94)', borderColor: theme.glassBorder }]}>
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    borderRadius: CardRadius + 8,
    borderWidth: 1,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  // Six equal columns: still fits a 360px-wide phone (about 55px each).
  tab: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: Spacing.half + 1,
    paddingVertical: Spacing.one,
  },
  label: { fontSize: 11, lineHeight: 14, fontWeight: 700 },
  pressed: { opacity: 0.7 },
});
