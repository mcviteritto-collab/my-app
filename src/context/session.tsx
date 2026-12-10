import * as Crypto from 'expo-crypto';
import { createContext, use, useState, type PropsWithChildren } from 'react';

import { DANIEL_FAST_PLAN_ID } from '@/data/daniel-fast';
import { starterGoals } from '@/data/goals';
import { MEAL_PLANS, MEAL_SLOTS, mealPlanById, planWeek } from '@/data/meals';
import type {
  Answers,
  FoodEntry,
  MealPrep,
  MealSlot,
  PersonalGoal,
  PlanId,
  Profile,
  Track,
} from '@/data/types';
import { dayKey } from '@/lib/dates';
import { currentPlanWeek } from '@/lib/grocery';
import { readJSON, writeJSON } from '@/lib/storage';

// NOTE: Accounts are stored on this device only. Swap this for a real backend
// (e.g. Supabase or Firebase Auth) before launching, so users can log in on any phone.

type StoredUser = {
  id: string;
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
};

export type User = Pick<StoredUser, 'id' | 'name' | 'email'>;

const USERS_KEY = 'users';
const SESSION_KEY = 'session';
const profileKey = (userId: string) => `profile:${userId}`;

const emptyMealPrep: MealPrep = {
  week: { Breakfast: null, Lunch: null, Snack: null, Dinner: null },
  planId: null,
  planWeek: null,
  days: 5,
  bought: [],
  prepDone: [],
  lastPrepDate: null,
};

const emptyProfile: Profile = {
  answers: null,
  plan: 'free',
  completed: [],
  goals: [],
  mealPrep: emptyMealPrep,
  track: null,
  faithDays: [],
  lifts: {},
  danielFast: null,
  weighIns: [],
  healthConnected: false,
  foodLog: [],
  reminders: null,
};

// Fills in fields added in later app versions so older saved profiles keep working.
function loadProfile(userId: string): Profile {
  const stored = readJSON<Partial<Profile>>(profileKey(userId), {});
  const mealPrep = { ...emptyMealPrep, ...stored.mealPrep };
  // Saved before plans had weeks: if the menu matches a plan's first week, that's the plan they picked.
  if (stored.mealPrep && stored.mealPrep.planId === undefined) {
    const match = MEAL_PLANS.find((p) => MEAL_SLOTS.every((s) => p.weeks[0][s] === mealPrep.week[s]));
    if (match) Object.assign(mealPrep, { planId: match.id, planWeek: 1 });
  }
  return { ...emptyProfile, ...stored, mealPrep };
}

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hashPassword(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

function loadUser(): User | null {
  const id = readJSON<string | null>(SESSION_KEY, null);
  const found = readJSON<StoredUser[]>(USERS_KEY, []).find((u) => u.id === id);
  return found ? { id: found.id, name: found.name, email: found.email } : null;
}

type SessionValue = {
  user: User | null;
  profile: Profile;
  signUp: (name: string, email: string, password: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => void;
  deleteAccount: () => void;
  saveAnswers: (answers: Answers) => void;
  choosePlan: (plan: PlanId) => void;
  completeWorkout: (workoutId: string) => void;
  /** A workout finished on the Apple Watch. `date` is when it ended (ISO); repeats the same day are ignored. */
  logWatchWorkout: (workoutId: string, date: string) => void;
  setTrack: (track: Track) => void;
  logFaith: () => void;
  logLift: (move: string, weight: number) => void;
  startDanielFast: () => void;
  endDanielFast: () => void;
  setBulk: (on: boolean) => void;
  logWeighIn: (lb: number) => void;
  setHealthConnected: (on: boolean) => void;
  logFood: (entry: Omit<FoodEntry, 'id' | 'day'>) => void;
  removeFood: (entryId: string) => void;
  setReminders: (reminders: Profile['reminders']) => void;
  addGoal: (goal: Omit<PersonalGoal, 'id' | 'progress'>) => void;
  bumpGoal: (goalId: string, delta: number) => void;
  removeGoal: (goalId: string) => void;
  setMealRecipe: (slot: MealSlot, recipeId: string | null) => void;
  /** Fills the week from a plan. Leave out `weekNum` to use this week of the month. */
  applyMealPlan: (planId: string, weekNum?: number) => void;
  setPrepDays: (days: MealPrep['days']) => void;
  toggleGrocery: (key: string) => void;
  togglePrepStep: (key: string) => void;
  finishPrep: () => void;
};

const toggle = (list: string[], key: string) =>
  list.includes(key) ? list.filter((k) => k !== key) : [...list, key];

/**
 * Records a finished workout, kept in date order: a watch workout from yesterday can sync after
 * today's, and "done today", the quick-workout rotation and the Gym Split week all read the order.
 */
function addCompleted(p: Profile, workoutId: string, date: string): Profile {
  const at = p.completed.findIndex((c) => c.date > date);
  const entry = { workoutId, date };
  return {
    ...p,
    completed: at === -1 ? [...p.completed, entry] : [...p.completed.slice(0, at), entry, ...p.completed.slice(at)],
    // A finished workout counts toward the "Workouts this month" goal automatically.
    goals: p.goals.map((g) => (g.unit === 'workouts' ? { ...g, progress: Math.min(g.target, g.progress + 1) } : g)),
  };
}

const SessionContext = createContext<SessionValue | null>(null);

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession must be wrapped in a <SessionProvider />');
  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(loadUser);
  const [profile, setProfile] = useState<Profile>(() => (user ? loadProfile(user.id) : emptyProfile));

  const startSession = (u: User) => {
    writeJSON(SESSION_KEY, u.id);
    setUser(u);
    setProfile(loadProfile(u.id));
  };

  // Changing what's on the menu starts a fresh shopping list and prep checklist.
  const updateMealPrep = (change: (m: MealPrep) => Partial<MealPrep>, resetProgress = false) =>
    updateProfile((p) => ({
      ...p,
      mealPrep: { ...p.mealPrep, ...(resetProgress ? { bought: [], prepDone: [] } : {}), ...change(p.mealPrep) },
    }));

  const updateProfile = (change: (p: Profile) => Profile) => {
    if (!user) return;
    setProfile((prev) => {
      const next = change(prev);
      writeJSON(profileKey(user.id), next);
      return next;
    });
  };

  const value: SessionValue = {
    user,
    profile,

    async signUp(name, email, password) {
      const cleanEmail = email.trim().toLowerCase();
      if (!name.trim()) return 'Please enter your name.';
      if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return 'Please enter a valid email.';
      if (password.length < 8) return 'Password must be at least 8 characters.';

      const taken = () => readJSON<StoredUser[]>(USERS_KEY, []).some((u) => u.email === cleanEmail);
      if (taken()) return 'An account with this email already exists.';

      const salt = toHex(Crypto.getRandomBytes(16));
      const passwordHash = await hashPassword(password, salt);
      // Check again after the wait, in case a second tap signed up meanwhile, and add to the latest list.
      if (taken()) return 'An account with this email already exists.';
      const stored: StoredUser = {
        id: Crypto.randomUUID(),
        name: name.trim(),
        email: cleanEmail,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      writeJSON(USERS_KEY, [...readJSON<StoredUser[]>(USERS_KEY, []), stored]);
      startSession(stored);
      return null;
    },

    async signIn(email, password) {
      const cleanEmail = email.trim().toLowerCase();
      const found = readJSON<StoredUser[]>(USERS_KEY, []).find((u) => u.email === cleanEmail);
      if (!found || (await hashPassword(password, found.salt)) !== found.passwordHash) {
        return 'Email or password is incorrect.';
      }
      startSession(found);
      return null;
    },

    signOut() {
      writeJSON(SESSION_KEY, null);
      setUser(null);
      setProfile(emptyProfile);
    },

    // Required by the App Store: removes the login and every bit of saved progress for this user.
    deleteAccount() {
      if (!user) return;
      writeJSON(USERS_KEY, readJSON<StoredUser[]>(USERS_KEY, []).filter((u) => u.id !== user.id));
      writeJSON(profileKey(user.id), null);
      writeJSON(SESSION_KEY, null);
      setUser(null);
      setProfile(emptyProfile);
    },

    saveAnswers(answers) {
      updateProfile((p) => ({
        ...p,
        answers,
        // Only seed starter goals the first time through the quiz.
        goals: p.goals.length
          ? p.goals
          : starterGoals(answers.goal, answers.daysPerWeek).map((g) => ({ ...g, id: Crypto.randomUUID() })),
      }));
    },

    choosePlan(plan) {
      updateProfile((p) => ({ ...p, plan }));
    },

    completeWorkout(workoutId) {
      updateProfile((p) => addCompleted(p, workoutId, new Date().toISOString()));
    },

    logWatchWorkout(workoutId, date) {
      updateProfile((p) =>
        // Finished on the phone too (or synced twice): it already counts.
        p.completed.some((c) => c.workoutId === workoutId && dayKey(c.date) === dayKey(date))
          ? p
          : addCompleted(p, workoutId, date)
      );
    },

    setTrack(track) {
      updateProfile((p) => ({ ...p, track }));
    },

    logFaith() {
      updateProfile((p) => {
        const today = dayKey(new Date());
        if (p.faithDays.includes(today)) return p;
        return {
          ...p,
          faithDays: [...p.faithDays, today],
          // Once a day, counts toward a "Morning devotional"-style goal if the user has one.
          goals: p.goals.map((g) =>
            /devotional/i.test(g.title) ? { ...g, progress: Math.min(g.target, g.progress + 1) } : g
          ),
        };
      });
    },

    logLift(move, weight) {
      updateProfile((p) => ({
        ...p,
        lifts: { ...p.lifts, [move.toLowerCase()]: { weight, date: new Date().toISOString() } },
      }));
    },

    startDanielFast() {
      const plan = mealPlanById(DANIEL_FAST_PLAN_ID);
      updateProfile((p) => ({
        ...p,
        danielFast: { start: dayKey(new Date()) },
        // Fill the week with fast-friendly meals, prepped for all 7 days.
        mealPrep: plan
          ? { ...p.mealPrep, week: { ...planWeek(plan, 1) }, planId: plan.id, planWeek: 1, days: 7, bought: [], prepDone: [] }
          : p.mealPrep,
      }));
    },

    endDanielFast() {
      updateProfile((p) => ({ ...p, danielFast: null }));
    },

    setBulk(on) {
      updateProfile((p) => (p.answers ? { ...p, answers: { ...p.answers, bulk: on } } : p));
    },

    logWeighIn(lb) {
      updateProfile((p) => {
        const today = dayKey(new Date());
        // One check-in per day: a second one today replaces the first.
        const others = p.weighIns.filter((w) => dayKey(w.date) !== today);
        return { ...p, weighIns: [...others, { date: new Date().toISOString(), lb }] };
      });
    },

    setHealthConnected(on) {
      updateProfile((p) => ({ ...p, healthConnected: on }));
    },

    logFood(entry) {
      updateProfile((p) => ({
        ...p,
        foodLog: [...p.foodLog, { ...entry, id: Crypto.randomUUID(), day: dayKey(new Date()) }],
      }));
    },

    removeFood(entryId) {
      updateProfile((p) => ({ ...p, foodLog: p.foodLog.filter((e) => e.id !== entryId) }));
    },

    setReminders(reminders) {
      updateProfile((p) => ({ ...p, reminders }));
    },

    addGoal(goal) {
      updateProfile((p) => ({ ...p, goals: [...p.goals, { ...goal, id: Crypto.randomUUID(), progress: 0 }] }));
    },

    bumpGoal(goalId, delta) {
      updateProfile((p) => ({
        ...p,
        goals: p.goals.map((g) =>
          g.id === goalId ? { ...g, progress: Math.max(0, Math.min(g.target, g.progress + delta)) } : g
        ),
      }));
    },

    removeGoal(goalId) {
      updateProfile((p) => ({ ...p, goals: p.goals.filter((g) => g.id !== goalId) }));
    },

    setMealRecipe(slot, recipeId) {
      updateMealPrep((m) => ({ week: { ...m.week, [slot]: recipeId } }), true);
    },

    applyMealPlan(planId, weekNum) {
      const plan = mealPlanById(planId);
      if (!plan) return;
      updateProfile((p) => {
        const n = weekNum ?? currentPlanWeek(plan, p);
        return {
          ...p,
          mealPrep: { ...p.mealPrep, week: { ...planWeek(plan, n) }, planId: plan.id, planWeek: n, bought: [], prepDone: [] },
        };
      });
    },

    setPrepDays(days) {
      updateMealPrep(() => ({ days }), true);
    },

    toggleGrocery(key) {
      updateMealPrep((m) => ({ bought: toggle(m.bought, key) }));
    },

    togglePrepStep(key) {
      updateMealPrep((m) => ({ prepDone: toggle(m.prepDone, key) }));
    },

    finishPrep() {
      updateProfile((p) => ({
        ...p,
        mealPrep: { ...p.mealPrep, bought: [], prepDone: [], lastPrepDate: new Date().toISOString() },
        // Counts toward a "Meal prep Sundays"-style goal if the user has one.
        goals: p.goals.map((g) =>
          /meal prep/i.test(g.title) ? { ...g, progress: Math.min(g.target, g.progress + 1) } : g
        ),
      }));
    },
  };

  return <SessionContext value={value}>{children}</SessionContext>;
}
