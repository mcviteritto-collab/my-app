import * as Crypto from 'expo-crypto';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { DANIEL_FAST_PLAN_ID } from '@/data/daniel-fast';
import { starterGoals } from '@/data/goals';
import { MEAL_PLANS, MEAL_SLOTS, mealPlanById, planWeek } from '@/data/meals';
import type {
  Answers,
  Body,
  FoodEntry,
  MealPrep,
  MealSlot,
  PersonalGoal,
  PlanId,
  Profile,
  Track,
  Tracking,
} from '@/data/types';
import { goalsOf } from '@/lib/answers';
import { dayKey } from '@/lib/dates';
import { pushSummary } from '@/lib/friends';
import { currentPlanWeek, planStartFor } from '@/lib/grocery';
import { readJSON, writeJSON } from '@/lib/storage';
import { CLOUD, supabase } from '@/lib/supabase';
import { reportHandledError } from '@/lib/report-error';
import { addToWaterLog } from '@/lib/water';

// Accounts: with Supabase set up (CLOUD), logins and saved progress live on the server, so people
// can log in on any phone and friends can see each other's progress. This phone keeps a copy so the
// app opens instantly and works offline; changes go up a moment later.
// Without Supabase (local testing), accounts stay on this device only, as before.
// Accounts made before the server existed move over the first time the person logs in.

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
  planStart: null,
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
  body: null,
  tracking: null,
  waterLog: {},
};

function loadProfile(userId: string): Profile {
  return normalizeProfile(readJSON<Partial<Profile>>(profileKey(userId), {}));
}

// Fills in fields added in later app versions so older saved profiles keep working.
function normalizeProfile(stored: Partial<Profile>): Profile {
  const mealPrep = { ...emptyMealPrep, ...stored.mealPrep };
  // Saved before plans had weeks: if the menu matches a plan's first week, that's the plan they picked.
  if (stored.mealPrep && stored.mealPrep.planId === undefined) {
    const match = MEAL_PLANS.find((p) => MEAL_SLOTS.every((s) => p.weeks[0][s] === mealPrep.week[s]));
    if (match) Object.assign(mealPrep, { planId: match.id, planWeek: 1 });
  }
  // Saved before plans rotated week to week: keep the week they're on as this week.
  if (mealPrep.planId && mealPrep.planWeek && !mealPrep.planStart) {
    mealPrep.planStart = planStartFor(mealPrep.planWeek);
  }
  return { ...emptyProfile, ...stored, mealPrep };
}

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hashPassword(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

// ---- Server accounts (CLOUD) ----

/** The signed-in server account, remembered so the app opens straight into it. */
const CLOUD_USER_KEY = 'cloud-user';
/** Set while this phone has changes the server hasn't got yet (offline, app closed early). */
const CLOUD_DIRTY_KEY = 'cloud-dirty';

let pushTimer: ReturnType<typeof setTimeout> | null = null;

/** Saves the whole profile (private to its owner) and the small summary friends can see. */
async function pushProfile(userId: string, profile: Profile) {
  const { error } = await supabase
    .from('member_data')
    .upsert({ user_id: userId, profile, updated_at: new Date().toISOString() });
  if (error) throw error;
  const { data: share } = await supabase
    .from('members')
    .select('share_streak, share_workouts, share_faith')
    .eq('id', userId)
    .single();
  if (share) await pushSummary(profile, share);
  writeJSON(CLOUD_DIRTY_KEY, null);
}

/** Waits a moment so a burst of taps (ticking off a grocery list) goes up as one save. */
function schedulePush(userId: string, profile: Profile) {
  writeJSON(CLOUD_DIRTY_KEY, true);
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    // Stays marked dirty on failure and goes up next time the app opens.
    void pushProfile(userId, profile).catch(reportHandledError);
  }, 1500);
}

async function pullProfile(userId: string): Promise<Partial<Profile> | null> {
  const { data, error } = await supabase.from('member_data').select('profile').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return (data?.profile as Partial<Profile> | undefined) ?? null;
}

/**
 * An account from before the server existed with this email and password, if this phone has one.
 * The password must match, so nobody else on a shared phone can claim someone's old progress.
 */
async function legacyAccount(email: string, password: string) {
  const found = readJSON<StoredUser[]>(USERS_KEY, []).find((u) => u.email === email);
  if (!found || (await hashPassword(password, found.salt)) !== found.passwordHash) return null;
  return found;
}

/** After an on-phone account has moved to the server, forget its saved password hash and old copy. */
function forgetLegacyAccount(id: string) {
  writeJSON(USERS_KEY, readJSON<StoredUser[]>(USERS_KEY, []).filter((u) => u.id !== id));
  writeJSON(profileKey(id), null);
  if (readJSON<string | null>(SESSION_KEY, null) === id) writeJSON(SESSION_KEY, null);
}

function friendlyAuthError(message: string) {
  if (/already registered|already exists/i.test(message)) return 'An account with this email already exists.';
  if (/email not confirmed/i.test(message)) return 'Please tap the link in the email we sent you, then log in.';
  if (/password/i.test(message) && /least|short|weak/i.test(message)) return 'Please choose a longer password.';
  if (/rate limit|security purposes|after \d+ seconds/i.test(message)) {
    return 'Please wait a minute before asking for another code.';
  }
  if (/network|fetch/i.test(message)) return 'Can’t reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

function loadUser(): User | null {
  if (CLOUD) return readJSON<User | null>(CLOUD_USER_KEY, null);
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
  /** Emails a reset code. Returns an error message, or null once it's on its way. */
  sendPasswordReset: (email: string) => Promise<string | null>;
  /** Checks the emailed code, saves the new password and logs in. Returns an error message, or null when done. */
  resetPassword: (email: string, code: string, password: string) => Promise<string | null>;
  /** Drops a half-finished reset (code checked, no new password yet) when the user leaves the screen. */
  cancelPasswordReset: () => void;
  /** Returns an error message, or null once the account is gone. */
  deleteAccount: () => Promise<string | null>;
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
  /** Saves the details the daily calorie and macro targets are worked out from. */
  setBody: (body: Body | null) => void;
  setHealthConnected: (on: boolean) => void;
  /** Saves which numbers the daily tracker shows and the water and step goals. */
  setTracking: (tracking: Tracking) => void;
  /** Adds water to today in mL; a negative amount takes some off (never below 0). */
  addWater: (ml: number) => void;
  logFood: (entry: Omit<FoodEntry, 'id' | 'day'>) => void;
  removeFood: (entryId: string) => void;
  setReminders: (reminders: Profile['reminders']) => void;
  addGoal: (goal: Omit<PersonalGoal, 'id' | 'progress'>) => void;
  bumpGoal: (goalId: string, delta: number) => void;
  removeGoal: (goalId: string) => void;
  setMealRecipe: (slot: MealSlot, recipeId: string | null) => void;
  /** Fills the week from a plan. Leave out `weekNum` to use this week of the plan (Week 1 for a new plan). */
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

  const endSession = () => {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = null;
    writeJSON(SESSION_KEY, null);
    writeJSON(CLOUD_USER_KEY, null);
    writeJSON(CLOUD_DIRTY_KEY, null);
    setUser(null);
    setProfile(emptyProfile);
  };

  /**
   * Opens a server account: the server's saved progress wins. If it has none yet, this phone's copy
   * goes up, either from a moved on-phone account or from an earlier offline session.
   */
  const startCloudSession = async (u: User, legacy: StoredUser | null) => {
    const pulled = await pullProfile(u.id);
    let next: Profile;
    if (pulled) {
      next = normalizeProfile(pulled);
    } else {
      next = legacy ? loadProfile(legacy.id) : loadProfile(u.id);
      await pushProfile(u.id, next);
    }
    if (legacy) forgetLegacyAccount(legacy.id);
    writeJSON(profileKey(u.id), next);
    writeJSON(CLOUD_USER_KEY, u);
    setUser(u);
    setProfile(next);
  };

  // On open: if the server ended this login (password change, account deleted on another phone),
  // sign out here too, and send up anything that didn't save last time.
  useEffect(() => {
    if (!CLOUD) return;
    const cachedId = user?.id;
    void supabase.auth.getSession().then(({ data, error }) => {
      // An error here usually means no connection: stay signed in and try again next time.
      if (!cachedId || error) return;
      if (data.session?.user.id !== cachedId) {
        endSession();
      } else if (readJSON<boolean>(CLOUD_DIRTY_KEY, false)) {
        void pushProfile(cachedId, loadProfile(cachedId)).catch(reportHandledError);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') endSession();
    });
    return () => listener.subscription.unsubscribe();
    // Runs once when the app opens; endSession only touches state setters and storage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      if (CLOUD) schedulePush(user.id, next);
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

      if (CLOUD) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { name: name.trim() } },
        });
        if (error) return friendlyAuthError(error.message);
        if (!data.session || !data.user) {
          return 'Check your email for a link to confirm your account, then come back and log in.';
        }
        try {
          await startCloudSession(
            { id: data.user.id, name: name.trim(), email: cleanEmail },
            await legacyAccount(cleanEmail, password)
          );
        } catch (error) {
          reportHandledError(error);
          return friendlyAuthError('network');
        }
        return null;
      }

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

      if (CLOUD) {
        const legacy = await legacyAccount(cleanEmail, password);
        const attempt = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        let authUser = attempt.data.user;
        const error = attempt.error;
        // First log-in since the update for an account made on this phone: create it on the server.
        if (error && legacy && /invalid/i.test(error.message)) {
          const created = await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: { data: { name: legacy.name } },
          });
          if (created.error) return friendlyAuthError(created.error.message);
          if (!created.data.session) {
            return 'We sent you an email to confirm your account. Tap the link, then log in again to bring your progress over.';
          }
          authUser = created.data.user;
        } else if (error) {
          if (/email not confirmed|network|fetch/i.test(error.message)) return friendlyAuthError(error.message);
          return 'Email or password is incorrect.';
        }
        if (!authUser) return 'Email or password is incorrect.';
        const name = String(authUser.user_metadata?.name ?? legacy?.name ?? '');
        try {
          await startCloudSession({ id: authUser.id, name, email: cleanEmail }, legacy);
        } catch (error) {
          reportHandledError(error);
          void supabase.auth.signOut();
          return friendlyAuthError('network');
        }
        return null;
      }

      const found = readJSON<StoredUser[]>(USERS_KEY, []).find((u) => u.email === cleanEmail);
      if (!found || (await hashPassword(password, found.salt)) !== found.passwordHash) {
        return 'Email or password is incorrect.';
      }
      startSession(found);
      return null;
    },

    signOut() {
      if (CLOUD) {
        // Send up anything still waiting before the login goes away.
        const pending = user && pushTimer ? pushProfile(user.id, profile).catch(reportHandledError) : Promise.resolve();
        void pending.then(() => supabase.auth.signOut());
      }
      endSession();
    },

    // Forgot password (server accounts only): Supabase emails a code, the user types it here with a
    // new password. A code instead of a link, so there's no deep link to catch and it works the same
    // on phones and the web. On-phone accounts have no email behind them, so they can't be reset.
    async sendPasswordReset(email) {
      const cleanEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return 'Please enter a valid email.';
      if (!CLOUD) return 'Password reset isn’t available in this version of the app.';
      // Succeeds whether or not an account exists, so nobody can use this to find out who has one.
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
      return error ? friendlyAuthError(error.message) : null;
    },

    async resetPassword(email, code, password) {
      const cleanEmail = email.trim().toLowerCase();
      const token = code.replace(/\s/g, '');
      if (password.length < 8) return 'Password must be at least 8 characters.';
      if (!CLOUD) return 'Password reset isn’t available in this version of the app.';

      // A code works once. If it was already checked (the new password was turned down), keep going.
      const current = await supabase.auth.getSession();
      let authUser = current.data.session?.user.email === cleanEmail ? current.data.session.user : null;
      if (!authUser) {
        if (!/^\d{6,10}$/.test(token)) return 'Please enter the code from the email.';
        const verified = await supabase.auth.verifyOtp({ email: cleanEmail, token, type: 'recovery' });
        if (verified.error) {
          if (/expired|invalid/i.test(verified.error.message)) {
            return 'That code is wrong or has expired. Check the email, or send a new code.';
          }
          return friendlyAuthError(verified.error.message);
        }
        authUser = verified.data.user;
      }
      if (!authUser) return 'Something went wrong. Please try again.';

      const updated = await supabase.auth.updateUser({ password });
      if (updated.error) {
        if (/different from the old/i.test(updated.error.message)) return 'Please choose a new password, not your old one.';
        return friendlyAuthError(updated.error.message);
      }

      try {
        const name = String(authUser.user_metadata?.name ?? '');
        await startCloudSession({ id: authUser.id, name, email: cleanEmail }, null);
      } catch (error) {
        // The new password is saved; only loading their progress failed, so a normal log-in will work.
        reportHandledError(error);
        void supabase.auth.signOut({ scope: 'local' });
        return 'Your new password is saved, but we couldn’t load your progress. Please log in.';
      }
      return null;
    },

    cancelPasswordReset() {
      // Only a reset login: never touch a real signed-in session.
      if (CLOUD && !readJSON<User | null>(CLOUD_USER_KEY, null)) void supabase.auth.signOut({ scope: 'local' });
    },

    // Required by the App Store: removes the login and every bit of saved progress for this user,
    // on the server (friends, cheers and shared progress included) and on this phone.
    async deleteAccount() {
      if (!user) return null;
      if (CLOUD) {
        const { error } = await supabase.rpc('delete_my_account');
        if (error) return 'Couldn’t delete your account. Check your connection and try again.';
        void supabase.auth.signOut();
      } else {
        writeJSON(USERS_KEY, readJSON<StoredUser[]>(USERS_KEY, []).filter((u) => u.id !== user.id));
      }
      writeJSON(profileKey(user.id), null);
      endSession();
      return null;
    },

    saveAnswers(answers) {
      updateProfile((p) => ({
        ...p,
        answers,
        // Only seed starter goals the first time through the quiz.
        goals: p.goals.length
          ? p.goals
          : starterGoals(goalsOf(answers), answers.daysPerWeek).map((g) => ({ ...g, id: Crypto.randomUUID() })),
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
          ? {
              ...p.mealPrep,
              week: { ...planWeek(plan, 1) },
              planId: plan.id,
              planWeek: 1,
              planStart: planStartFor(1),
              days: 7,
              bought: [],
              prepDone: [],
            }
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

    setBody(body) {
      updateProfile((p) => ({ ...p, body }));
    },

    setHealthConnected(on) {
      updateProfile((p) => ({ ...p, healthConnected: on }));
    },

    setTracking(tracking) {
      updateProfile((p) => ({ ...p, tracking }));
    },

    addWater(ml) {
      updateProfile((p) => ({ ...p, waterLog: addToWaterLog(p.waterLog, dayKey(new Date()), ml) }));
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
        // A new plan starts at Week 1 this week; picking a week of the same plan makes that week "this week".
        const samePlan = p.mealPrep.planId === plan.id;
        const n = weekNum ?? (samePlan ? currentPlanWeek(plan, p) : 1);
        return {
          ...p,
          mealPrep: {
            ...p.mealPrep,
            week: { ...planWeek(plan, n) },
            planId: plan.id,
            planWeek: n,
            planStart: planStartFor(n),
            bought: [],
            prepDone: [],
          },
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
