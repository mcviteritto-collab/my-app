import { router, useFocusEffect } from 'expo-router';
import { ArrowDownRight, ArrowUpRight, Droplet, Flame, Footprints, Minus, Plus } from 'lucide-react-native';
import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Icon, IconText } from '@/components/icon';
import { Button, Card, Eyebrow, ProgressBar } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { CardRadius, ControlRadius, PressedOpacity, Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import type { Tracking } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { dayKey } from '@/lib/dates';
import { dayEntries, sumEntries } from '@/lib/food';
import { HEALTH_NAME, dayActivity, healthUnavailableReason, type DayActivity } from '@/lib/health';
import { dailyTargets } from '@/lib/targets';
import { formatDistance, formatWater, glassMl, waterOn, waterStreak } from '@/lib/water';

const fmt = (x: number) => Math.round(x).toLocaleString();

/** Today's and yesterday's steps and distance, read again each time the screen comes into view. */
export function useDayActivity(enabled: boolean) {
  const [days, setDays] = useState<{ today: DayActivity | null; yesterday: DayActivity | null } | null>(null);
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      let cancelled = false;
      Promise.all([dayActivity(0), dayActivity(1)]).then(([today, yesterday]) => {
        if (!cancelled) setDays({ today, yesterday });
      });
      return () => {
        cancelled = true;
      };
    }, [enabled])
  );
  return enabled ? days : null;
}

/** The tracker at the top of the Meals tab's Tracker section. */
export function DailyTracker() {
  const { profile, addWater } = useSession();
  const theme = useTheme();
  const t = profile.tracking;
  const activity = useDayActivity(!!t?.steps && profile.healthConnected);

  if (!t) {
    return (
      <Card style={{ borderColor: theme.accent, borderWidth: 1.5 }}>
        <Eyebrow>🆕 Daily tracking</Eyebrow>
        <ThemedText style={Type.cardTitle}>Water, steps and fuel in one place</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Track your water with one tap and see today’s steps next to your food. Pick only what you want.
        </ThemedText>
        <Button title="Set up my tracking" onPress={() => router.push('/tracking')} />
      </Card>
    );
  }

  const now = new Date();
  const entries = dayEntries(profile.foodLog, dayKey(now));
  const sum = sumEntries(entries);
  const target = dailyTargets(profile);
  const ml = waterOn(profile, now);

  return (
    <View style={styles.stack}>
      {(t.macros || t.water) && (
        <View style={styles.pair}>
          {t.macros && (
            <FuelTile
              calories={sum.cal}
              protein={sum.protein}
              calorieGoal={target?.calories ?? null}
              proteinGoal={target?.protein ?? null}
              onPress={() => router.push('/add-food')}
            />
          )}
          {t.water && (
            <WaterTile
              ml={ml}
              goalMl={t.waterGoalMl}
              unit={t.unit}
              streak={waterStreak(profile, t.waterGoalMl, now)}
              onAdd={() => addWater(glassMl(t.unit))}
              onUndo={ml > 0 ? () => addWater(-glassMl(t.unit)) : undefined}
            />
          )}
        </View>
      )}
      {t.steps && (
        <StepsTile
          goal={t.stepGoal}
          unit={t.unit}
          today={activity?.today ?? null}
          yesterday={activity?.yesterday ?? null}
          state={!HEALTH_NAME ? 'unavailable' : profile.healthConnected ? (activity ? 'ready' : 'loading') : 'off'}
        />
      )}
      <Button title="Change what I track" variant="ghost" onPress={() => router.push({ pathname: '/tracking', params: { step: 'pick' } })} />
    </View>
  );
}

/** The same tiles with made-up numbers, for the intro screen. Nothing on it can be tapped. */
export function TrackingSample() {
  return (
    <View style={styles.stack} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.pair}>
        <FuelTile calories={1450} protein={112} calorieGoal={2100} proteinGoal={150} />
        <WaterTile ml={1300} goalMl={2200} unit="oz" streak={4} />
      </View>
      <StepsTile
        goal={8000}
        unit="oz"
        state="ready"
        today={{ steps: 6240, meters: 4700 }}
        yesterday={{ steps: 5110, meters: 3900 }}
      />
    </View>
  );
}

function Tile({ children, onPress, label }: { children: ReactNode; onPress?: () => void; label?: string }) {
  const theme = useTheme();
  const style = [styles.tile, { backgroundColor: theme.backgroundElement, borderColor: theme.glassBorder }];
  if (!onPress) return <View style={style}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

/** A ring that fills with the day's calories, with calories and protein under it. */
function FuelTile({
  calories,
  protein,
  calorieGoal,
  proteinGoal,
  onPress,
}: {
  calories: number;
  protein: number;
  calorieGoal: number | null;
  proteinGoal: number | null;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const size = 96;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const share = calorieGoal ? Math.min(1, calories / calorieGoal) : 0;
  return (
    <Tile onPress={onPress} label={`Add food. ${fmt(calories)} calories and ${fmt(protein)} grams of protein today.`}>
      <Eyebrow icon={Flame}>Fuel</Eyebrow>
      <View style={styles.ringWrap}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={theme.backgroundSelected} strokeWidth={stroke} fill="none" />
          {share > 0 && (
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={theme.accent}
              strokeWidth={stroke}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${c * share} ${c}`}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )}
        </Svg>
        <View style={styles.ringCenter}>
          {calorieGoal ? (
            <ThemedText style={styles.ringPct}>{Math.round(share * 100)}%</ThemedText>
          ) : (
            <Icon icon={Plus} color={theme.accent} size="large" />
          )}
        </View>
      </View>
      <View style={styles.split}>
        <View>
          <ThemedText style={styles.num}>{fmt(calories)}</ThemedText>
          <ThemedText themeColor="textSecondary" style={Type.fine}>
            {calorieGoal ? `of ${fmt(calorieGoal)} cal` : 'calories'}
          </ThemedText>
        </View>
        <View style={styles.right}>
          <ThemedText style={[styles.num, { color: theme.accent }]}>{fmt(protein)}g</ThemedText>
          <ThemedText themeColor="textSecondary" style={Type.fine}>
            {proteinGoal ? `of ${fmt(proteinGoal)}g protein` : 'protein'}
          </ThemedText>
        </View>
      </View>
    </Tile>
  );
}

const WATER_BLOCKS = 8;

/** Water left today, the streak, and a one-tap glass button, beside a column of blocks that fill up. */
function WaterTile({
  ml,
  goalMl,
  unit,
  streak,
  onAdd,
  onUndo,
}: {
  ml: number;
  goalMl: number;
  unit: Tracking['unit'];
  streak: number;
  onAdd?: () => void;
  onUndo?: () => void;
}) {
  const theme = useTheme();
  const share = goalMl ? Math.min(1, ml / goalMl) : 0;
  const lit = share * WATER_BLOCKS;
  const left = Math.max(0, goalMl - ml);
  const glass = formatWater(glassMl(unit), unit);
  return (
    <Tile>
      <Eyebrow icon={Droplet}>Water</Eyebrow>
      <View style={styles.waterBody}>
        <View style={styles.flex}>
          {left > 0 ? (
            <>
              <ThemedText style={styles.big} numberOfLines={1} adjustsFontSizeToFit>
                {formatWater(left, unit).toUpperCase()}
              </ThemedText>
              <ThemedText type="smallBold">left today</ThemedText>
            </>
          ) : (
            <>
              <ThemedText style={[styles.big, { color: theme.accent }]}>DONE</ThemedText>
              <ThemedText type="smallBold">{formatWater(ml, unit)} today</ThemedText>
            </>
          )}
          <ThemedText style={[Type.fine, { color: theme.accent }]}>
            {Math.round(share * 100)}%{streak > 0 ? ` · ${streak}-day streak` : ''}
          </ThemedText>
        </View>
        <View style={styles.column} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }}>
          {Array.from({ length: WATER_BLOCKS }, (_, i) => WATER_BLOCKS - 1 - i).map((i) => (
            <View key={i} style={[styles.cBlock, { backgroundColor: theme.backgroundSelected }]}>
              <View
                style={[
                  styles.cFill,
                  { height: `${Math.max(0, Math.min(1, lit - i)) * 100}%`, backgroundColor: theme.accent },
                ]}
              />
            </View>
          ))}
        </View>
      </View>
      <View style={styles.waterButtons}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${glass} of water`}
          disabled={!onAdd}
          onPress={onAdd}
          style={({ pressed }) => [styles.pill, { backgroundColor: theme.backgroundSelected }, pressed && styles.pressed]}>
          <IconText icon={Plus} type="smallBold" color={theme.text}>
            {glass}
          </IconText>
        </Pressable>
        {onUndo && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Take off ${glass} of water`}
            hitSlop={8}
            onPress={onUndo}
            style={({ pressed }) => [styles.undo, { borderColor: theme.border }, pressed && styles.pressed]}>
            <Icon icon={Minus} color={theme.textSecondary} />
          </Pressable>
        )}
      </View>
    </Tile>
  );
}

/** Today's steps against the goal, compared with yesterday, with today's walking distance. */
function StepsTile({
  goal,
  unit,
  today,
  yesterday,
  state,
}: {
  goal: number;
  unit: Tracking['unit'];
  today: DayActivity | null;
  yesterday: DayActivity | null;
  state: 'ready' | 'loading' | 'off' | 'unavailable';
}) {
  const theme = useTheme();
  if (state !== 'ready' || !today) {
    return (
      <Tile>
        <Eyebrow icon={Footprints}>Steps</Eyebrow>
        {state === 'unavailable' ? (
          <ThemedText type="small" themeColor="textSecondary">
            {healthUnavailableReason()}
          </ThemedText>
        ) : state === 'off' ? (
          <>
            <ThemedText type="small" themeColor="textSecondary">
              Steps come from {HEALTH_NAME} and your watch. Turn on watch sync to see them here.
            </ThemedText>
            <Button title={`Connect ${HEALTH_NAME}`} variant="secondary" onPress={() => router.push({ pathname: '/tracking', params: { step: 'pick' } })} />
          </>
        ) : (
          <ThemedText type="small" themeColor="textSecondary">
            Reading your steps…
          </ThemedText>
        )}
      </Tile>
    );
  }
  const diff = yesterday ? today.steps - yesterday.steps : null;
  const share = goal ? today.steps / goal : 0;
  return (
    <Tile>
      <Eyebrow icon={Footprints}>Steps</Eyebrow>
      <View style={styles.stepsRow}>
        <View style={styles.flex}>
          <ThemedText style={styles.big}>{fmt(today.steps)}</ThemedText>
          {diff !== null && (
            <View style={styles.inline}>
              <ThemedText themeColor="textSecondary" style={Type.fine}>
                vs. yesterday
              </ThemedText>
              <IconText
                icon={diff >= 0 ? ArrowUpRight : ArrowDownRight}
                color={diff >= 0 ? theme.accent : theme.accentAlt}
                style={Type.fine}>
                {fmt(Math.abs(diff))}
              </IconText>
            </View>
          )}
          {today.meters !== null && (
            <View style={styles.inline}>
              <ThemedText themeColor="textSecondary" style={Type.fine}>
                Distance
              </ThemedText>
              <ThemedText style={[Type.fine, { color: theme.accent }]}>{formatDistance(today.meters, unit)}</ThemedText>
            </View>
          )}
        </View>
        <View style={styles.goalBox}>
          <ThemedText style={[styles.goalPct, { color: share >= 1 ? theme.accent : theme.text }]}>
            {Math.round(share * 100)}%
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={Type.fine}>
            of {fmt(goal)}
          </ThemedText>
        </View>
      </View>
      <ProgressBar value={share} />
    </Tile>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.three },
  pair: { flexDirection: 'row', gap: Spacing.three },
  flex: { flex: 1 },
  tile: {
    flex: 1,
    borderRadius: CardRadius,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  pressed: { opacity: PressedOpacity },
  ringWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.one },
  ringCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  ringPct: { ...Type.statSmall, fontSize: 22, lineHeight: 28 },
  split: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.one },
  right: { alignItems: 'flex-end' },
  num: { ...Type.statSmall, fontSize: 22, lineHeight: 28, fontVariant: ['tabular-nums'] },
  big: { ...Type.statSmall, fontVariant: ['tabular-nums'] },
  waterBody: { flexDirection: 'row', gap: Spacing.two, flex: 1 },
  column: { width: 22, gap: 3, justifyContent: 'flex-end' },
  cBlock: { flex: 1, minHeight: 8, borderRadius: 2, overflow: 'hidden', justifyContent: 'flex-end' },
  cFill: { width: '100%' },
  waterButtons: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  pill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: ControlRadius,
  },
  undo: {
    width: 36,
    height: 36,
    borderRadius: ControlRadius,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  inline: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  goalBox: { alignItems: 'flex-end' },
  goalPct: { ...Type.statSmall, fontVariant: ['tabular-nums'] },
});
