export type GoalId = 'lose-weight' | 'build-muscle' | 'get-active' | 'more-energy';
export type Level = 'brand-new' | 'some-experience' | 'falling-off' | 'active';
export type Equipment = 'none' | 'dumbbells' | 'gym';
export type PlanId = 'free' | 'monthly' | 'yearly';
export type Minutes = 10 | 20 | 30 | 60 | 120 | 180;
export type DaysPerWeek = 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Sign-up answers. Goals, equipment, minutes and days can each have several picks (the *All and
 * `goals` lists); the single fields are worked out from them in src/lib/answers.ts. Answers saved
 * before multi-pick only have the single fields.
 */
export type Answers = {
  /** Main goal: the first one picked. */
  goal: GoalId;
  /** Every goal picked, main goal first. */
  goals?: GoalId[];
  level: Level;
  /** The best equipment picked (a gym covers the rest). */
  equipment: Equipment;
  equipmentAll?: Equipment[];
  /** The longest workout length picked. */
  minutes: Minutes;
  minutesAll?: Minutes[];
  /** The fewest days picked: the weekly target. */
  daysPerWeek: DaysPerWeek;
  daysAll?: DaysPerWeek[];
  /** Bulk mode: wants to gain weight (only asked for the build-muscle goal). */
  bulk?: boolean;
};

export type PersonalGoal = {
  id: string;
  title: string;
  target: number;
  unit: string;
  progress: number;
};

export type MealSlot = 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';

export type MealPrep = {
  /** Recipe chosen for each meal of the day; the same meal is eaten every prep day. */
  week: Record<MealSlot, string | null>;
  /** The ready-made plan the week came from (null = picked by hand), and which week of it. */
  planId: string | null;
  planWeek: number | null;
  days: 3 | 5 | 7;
  /** Grocery items checked off, keyed by "name|unit". */
  bought: string[];
  /** Prep steps checked off, keyed by "recipeId:stepIndex". */
  prepDone: string[];
  lastPrepDate: string | null;
};

/** One line in the food log. Nutrients are copied in when logged, so old days never change. */
export type FoodEntry = {
  id: string;
  /** Local "YYYY-MM-DD" day it was eaten. */
  day: string;
  meal: MealSlot;
  name: string;
  /** e.g. "150 g" or "1 serving". */
  amount: string;
  /** USDA FoodData Central id, when it came from the USDA list. */
  fdcId?: number;
  grams?: number;
  cal: number;
  protein: number;
  /** null when unknown (quick add or a prepped recipe). */
  carbs: number | null;
  fat: number | null;
  /** true for approximate numbers (recipes, quick add) rather than USDA lab data. */
  estimate?: boolean;
};

/** Which training plan drives the Today screen. */
export type Track = 'quick' | 'split';

export type Profile = {
  answers: Answers | null;
  plan: PlanId;
  completed: { workoutId: string; date: string }[];
  goals: PersonalGoal[];
  mealPrep: MealPrep;
  /** null = pick automatically from the user's answers. */
  track: Track | null;
  /** Local "YYYY-MM-DD" days the user logged reading the verse and praying. */
  faithDays: string[];
  /** Last weight used per move, keyed by lowercase move name. */
  lifts: Record<string, { weight: number; date: string }>;
  /** The 21-day Daniel Fast, with its local "YYYY-MM-DD" start day. */
  danielFast: { start: string } | null;
  /** Bodyweight check-ins in pounds, oldest first. */
  weighIns: { date: string; lb: number }[];
  /** Apple Health / Health Connect sync turned on (watches sync through these). */
  healthConnected: boolean;
  /** Everything the user logged in the calorie tracker, oldest first. */
  foodLog: FoodEntry[];
  /** Daily reminder settings; null = never asked yet. `hour` is 0–23 and `minute` 0–59, local time. */
  reminders: { on: boolean; hour: number; minute?: number } | null;
};
