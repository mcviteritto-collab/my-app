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
  /** "YYYY-MM-DD" Monday of the plan's Week 1, so the menus rotate week after week. */
  planStart?: string | null;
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

/** What the daily calorie and macro targets are worked out from (src/lib/targets.ts). */
export type Body = {
  sex: 'female' | 'male';
  birthYear: number;
  heightIn: number;
  /** National Academies activity levels (DRI for Energy, 2023). */
  activity: 'inactive' | 'low' | 'active' | 'very';
  /** Pregnant or breastfeeding: no targets are shown, since needs change. */
  pregnant?: boolean;
};

/**
 * Daily tracking on the Meals tab's Tracker: which numbers to show and the daily goals.
 * Water is stored in mL; `unit` only changes how it's shown.
 */
export type Tracking = {
  water: boolean;
  steps: boolean;
  macros: boolean;
  waterGoalMl: number;
  stepGoal: number;
  unit: 'oz' | 'ml';
};

/** Which training plan drives the Today screen. */
/** Which program Today follows: the 4-Week Plan, the Gym Split, or Her Strength (women's program). */
export type Track = 'quick' | 'split' | 'her';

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
  /** For daily calorie and macro targets; null = not set up yet. */
  body: Body | null;
  /** What the daily tracker shows; null = the tracking intro hasn't been finished yet. */
  tracking: Tracking | null;
  /** Water drunk each local "YYYY-MM-DD" day, in mL. Only the last 90 days are kept. */
  waterLog: Record<string, number>;
};
