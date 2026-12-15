import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Disclaimer, Eyebrow, HeroCard, Screen } from '@/components/kit';
import { MacroRow } from '@/components/macro-row';
import { PlanCard } from '@/components/plan-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/context/session';
import { MEAL_PLANS } from '@/data/meals';
import { ageOf, dailyTargets } from '@/lib/targets';
import { currentHerWeek, userTrack } from '@/lib/today';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

/**
 * Daily iron and calcium for women, from the NIH Office of Dietary Supplements fact sheets
 * (Recommended Dietary Allowances, not pregnant or breastfeeding).
 */
function ironFor(age: number | null) {
  if (age === null) return '18 mg a day from 19 to 50, and 8 mg from 51 on';
  return age <= 50 ? '18 mg a day' : '8 mg a day';
}
function calciumFor(age: number | null) {
  if (age === null) return '1,000 mg a day from 19 to 50, and 1,200 mg from 51 on';
  return age <= 50 ? '1,000 mg a day' : '1,200 mg a day';
}

/** The Women's fitness hub: Her Strength, women's meal plans, daily targets, iron and calcium. */
export default function Women() {
  useMarkInteractive();
  const { profile } = useSession();
  const targets = dailyTargets(profile);
  const body = profile.body;
  const age = body?.sex === 'female' ? ageOf(body) : null;
  const herPlans = MEAL_PLANS.filter((p) => p.forWho === 'her');
  const herWeek = currentHerWeek(profile).week;

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Strength training, meal plans and nutrition built for women, with every number from trusted health
        sources.
      </ThemedText>

      <Eyebrow>🏋️‍♀️ Train</Eyebrow>
      <HeroCard
        goal="build-muscle"
        emoji="🌸"
        eyebrow={`3 days a week · 8 weeks${userTrack(profile) === 'her' ? ` · You’re on Week ${herWeek}` : ''}`}
        title="Her Strength"
        meta="Full-body dumbbell workouts that get a little harder every week, so you keep getting stronger."
        onPress={() => router.push('/her-program')}
      />

      <Eyebrow>🎯 Your daily targets</Eyebrow>
      <Card>
        {targets ? (
          <>
            <MacroRow macros={targets} />
            <Button title="Change my targets" variant="ghost" onPress={() => router.push('/targets')} />
          </>
        ) : (
          <>
            <ThemedText type="small" themeColor="textSecondary">
              Get calorie, protein, carb and fat targets worked out from your age, height, weight and how active
              you are.
            </ThemedText>
            <Button title="🎯 Set my daily targets" onPress={() => router.push('/targets')} />
          </>
        )}
      </Card>

      <Eyebrow>🥗 Meal plans for women</Eyebrow>
      {herPlans.map((p) => (
        <PlanCard key={p.id} plan={p} />
      ))}
      <Button
        title="📖 Browse recipes for women"
        variant="secondary"
        onPress={() => router.push({ pathname: '/meals', params: { section: 'recipes', for: 'her' } } as Href)}
      />

      <Eyebrow>🩸 Iron and calcium</Eyebrow>
      <Card>
        <ThemedText type="small">
          Women need more iron than men before menopause, and calcium keeps bones strong as you train.
        </ThemedText>
        <View style={styles.row}>
          <ThemedText type="smallBold">Iron: </ThemedText>
          <ThemedText type="small" style={styles.flex}>
            {ironFor(age)}. Found in fortified breakfast cereal, beef, lentils, white beans, tofu and spinach. Eat
            plant sources with fruit or peppers, since vitamin C helps your body take in their iron.
          </ThemedText>
        </View>
        <View style={styles.row}>
          <ThemedText type="smallBold">Calcium: </ThemedText>
          <ThemedText type="small" style={styles.flex}>
            {calciumFor(age)}. Found in milk, yogurt, cheese, canned salmon or sardines with the bones, kale,
            broccoli, and calcium-fortified soy or almond milk and tofu.
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          From the National Institutes of Health. Pregnant or breastfeeding women need different amounts. Ask your
          doctor before taking an iron or calcium supplement.
        </ThemedText>
        <Button title="See our sources" variant="ghost" onPress={() => router.push('/nutrition-sources')} />
      </Card>
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.one, marginTop: Spacing.two },
  flex: { flex: 1 },
});
