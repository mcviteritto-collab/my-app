import type { Profile } from '@/data/types';
import { mondayOf } from '@/lib/dates';
import { graceStreak } from '@/lib/streak';
import { workoutsThisWeek } from '@/lib/progress';
import { supabase } from '@/lib/supabase';
import { sessionById } from '@/lib/today';

/** What a member lets friends see. Off = friends see nothing for that item. */
export type ShareSettings = { share_streak: boolean; share_workouts: boolean; share_faith: boolean };

export type Me = ShareSettings & { id: string; display_name: string; friend_code: string };

export type RecentWorkout = { title: string; date: string };

export type FriendRow = {
  friendship_id: number;
  member_id: string;
  display_name: string;
  status: 'pending' | 'accepted';
  /** For a pending request: true = they asked you. */
  incoming: boolean;
  streak_days: number | null;
  workouts_this_week: number | null;
  recent_workouts: RecentWorkout[] | null;
  faith_days_this_week: number | null;
  progress_updated_at: string | null;
  cheered_today: boolean;
  prayed_today: boolean;
};

export type CheerRow = { sender_name: string; kind: 'cheer' | 'pray'; created_at: string };

export type CheerKind = CheerRow['kind'];
export type ReportReason = 'name' | 'harassment' | 'other';

/**
 * The small summary friends can see, built from the profile on this phone. Only what the member
 * chose to share is filled in. Weight, food, lifts and Apple Health data are never part of it.
 */
export function shareableSummary(profile: Profile, share: ShareSettings) {
  const monday = mondayOf(new Date());
  const recent = profile.completed
    .slice(-5)
    .reverse()
    .map((c) => ({ title: sessionById(c.workoutId)?.title ?? 'Workout', date: c.date }));
  return {
    streak_days: share.share_streak ? graceStreak(profile).days : null,
    workouts_this_week: share.share_workouts ? workoutsThisWeek(profile) : null,
    recent_workouts: share.share_workouts ? recent : null,
    faith_days_this_week: share.share_faith
      ? profile.faithDays.filter((d) => new Date(`${d}T12:00:00`) >= monday).length
      : null,
    updated_at: new Date().toISOString(),
  };
}

async function myId() {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Please log in again.');
  return id;
}

export async function loadMe(): Promise<Me> {
  const id = await myId();
  const { data, error } = await supabase
    .from('members')
    .select('id, display_name, friend_code, share_streak, share_workouts, share_faith')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as Me;
}

export async function saveShareSettings(change: Partial<ShareSettings>) {
  const id = await myId();
  const { error } = await supabase.from('members').update(change).eq('id', id);
  if (error) throw error;
}

/** Writes the friend-visible summary. Called after progress changes and when sharing choices change. */
export async function pushSummary(profile: Profile, share: ShareSettings) {
  const id = await myId();
  const { error } = await supabase.from('shared_progress').upsert({ user_id: id, ...shareableSummary(profile, share) });
  if (error) throw error;
}

export async function loadFriends(): Promise<FriendRow[]> {
  const { data, error } = await supabase.rpc('friends_overview');
  if (error) throw error;
  return (data ?? []) as FriendRow[];
}

export async function loadCheers(): Promise<CheerRow[]> {
  const { data, error } = await supabase.rpc('recent_cheers');
  if (error) throw error;
  return (data ?? []) as CheerRow[];
}

const ADD_MESSAGES: Record<string, string> = {
  sent: 'Request sent! You’ll see their progress once they accept.',
  accepted: 'You’re now friends!',
  already: 'You’re already friends, or a request is waiting.',
  self: 'That’s your own code.',
  not_found: 'No one has that code. Check it and try again.',
};

/** Sends a friend request by code. Returns a message to show. */
export async function addFriend(code: string) {
  const clean = code.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(clean)) return ADD_MESSAGES.not_found;
  const { data, error } = await supabase.rpc('add_friend', { code: clean });
  if (error) throw error;
  return ADD_MESSAGES[data as string] ?? ADD_MESSAGES.not_found;
}

export async function acceptFriend(friendshipId: number) {
  const { error } = await supabase.rpc('accept_friend', { request_id: friendshipId });
  if (error) throw error;
}

/** Declines a request, cancels your own, or removes a friend. */
export async function removeFriend(friendshipId: number) {
  const { error } = await supabase.from('friendships').delete().eq('id', friendshipId);
  if (error) throw error;
}

export async function blockMember(memberId: string) {
  const { error } = await supabase.rpc('block_member', { other: memberId });
  if (error) throw error;
}

export async function reportMember(memberId: string, reason: ReportReason) {
  const id = await myId();
  const { error } = await supabase.from('reports').insert({ reporter: id, reported: memberId, reason });
  if (error) throw error;
}

/** One cheer and one prayer per friend per day. */
export async function sendCheer(memberId: string, kind: CheerKind) {
  const id = await myId();
  const { error } = await supabase.from('cheers').insert({ sender: id, recipient: memberId, kind });
  // 23505 = already sent today: nothing to do.
  if (error && error.code !== '23505') throw error;
}

/** Text for the invite: the code, plus a link that opens the app on a phone that has it. */
export function inviteMessage(code: string) {
  return `Train with me on Faith for Fitness! Add me with my friend code ${code}, or open faithforfitness://friend/${code}`;
}
