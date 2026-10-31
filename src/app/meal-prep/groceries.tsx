import { router } from 'expo-router';

import { CheckRow } from '@/components/check-row';
import { Button, Card, ProgressBar, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { useSession } from '@/context/session';
import { groceryList, shoppingLabel } from '@/lib/grocery';

export default function Groceries() {
  const { profile, toggleGrocery } = useSession();
  const mp = profile.mealPrep;
  const groups = groceryList(mp);
  const all = groups.flatMap((g) => g.items);
  const bought = all.filter((i) => mp.bought.includes(i.key)).length;

  if (!all.length) {
    return (
      <Screen>
        <ThemedText>Your week is empty. Pick some recipes on the Meal Prep tab first.</ThemedText>
        <Button title="Back to meal prep" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ThemedText themeColor="textSecondary">
        Everything for {mp.days} days, sorted by store section. Tap items as they go in your cart.
      </ThemedText>
      <ProgressBar value={bought / all.length} />
      <ThemedText type="small" themeColor="textSecondary">
        {bought} of {all.length} in your cart
      </ThemedText>

      {groups.map((g) => (
        <Card key={g.aisle}>
          <ThemedText type="smallBold">{g.aisle}</ThemedText>
          {g.items.map((item) => (
            <CheckRow
              key={item.key}
              label={shoppingLabel(item)}
              checked={mp.bought.includes(item.key)}
              onPress={() => toggleGrocery(item.key)}
            />
          ))}
        </Card>
      ))}

      <ThemedText type="small" themeColor="textSecondary">
        Already have salt, pepper, oil and spices? Skip them. Amounts are rounded up so you won’t run short.
      </ThemedText>
      {bought === all.length && <Button title="All shopped! Start prep day 👩‍🍳" onPress={() => router.replace('/meal-prep/cook')} />}
    </Screen>
  );
}
