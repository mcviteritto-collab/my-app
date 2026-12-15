import { useFocusEffect } from 'expo-router';
import { HandHeart, PartyPopper, UserPlus } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Share, StyleSheet, Switch, View } from 'react-native';

import { Button, Card, Eyebrow, Field, Heading, Screen } from '@/components/kit';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Type } from '@/constants/theme';
import { useSession } from '@/context/session';
import { useTheme } from '@/hooks/use-theme';
import {
  acceptFriend,
  addFriend,
  blockMember,
  inviteMessage,
  loadCheers,
  loadFriends,
  loadMe,
  pushSummary,
  removeFriend,
  reportMember,
  saveShareSettings,
  sendCheer,
  type CheerKind,
  type CheerRow,
  type FriendRow,
  type Me,
  type ReportReason,
  type ShareSettings,
} from '@/lib/friends';
import { CLOUD } from '@/lib/supabase';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { reportHandledError } from '@/lib/report-error';

/** Friends: add people by code, see each other's streaks and workouts, and cheer or pray for them. */
export default function Friends() {
  useMarkInteractive();
  if (!CLOUD) {
    return (
      <Screen tabs>
        <Heading title="Friends" subtitle="Train together. Pray for each other." />
        <Card>
          <ThemedText type="cardTitle">Coming soon</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Soon you’ll be able to add friends, see each other’s streaks and cheer each other on.
          </ThemedText>
        </Card>
      </Screen>
    );
  }
  return <FriendsScreen />;
}

function FriendsScreen() {
  const { profile } = useSession();
  const theme = useTheme();
  const [me, setMe] = useState<Me | null>(null);
  const [friends, setFriends] = useState<FriendRow[]>([]);
  const [cheers, setCheers] = useState<CheerRow[]>([]);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [m, f, c] = await Promise.all([loadMe(), loadFriends(), loadCheers()]);
      setMe(m);
      setFriends(f);
      setCheers(c);
      setError(null);
    } catch (error) {
      reportHandledError(error);
      setError('Can’t reach the server. Check your connection and try again.');
    }
  }, []);

  // Reload each time the tab opens, so new requests and cheers show up.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  /** Runs one action, shows what went wrong if it fails, then reloads. */
  const act = async (run: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await run();
    } catch (error) {
      reportHandledError(error);
      setError('That didn’t work. Check your connection and try again.');
    } finally {
      setBusy(false);
      await refresh();
    }
  };

  const submitCode = () =>
    act(async () => {
      setMessage(await addFriend(code));
      setCode('');
    });

  const changeShare = (change: Partial<ShareSettings>) => {
    if (!me) return;
    const next = { ...me, ...change };
    setMe(next);
    void act(async () => {
      await saveShareSettings(change);
      await pushSummary(profile, next);
    });
  };

  const incoming = friends.filter((f) => f.status === 'pending' && f.incoming);
  const outgoing = friends.filter((f) => f.status === 'pending' && !f.incoming);
  const accepted = friends.filter((f) => f.status === 'accepted');

  return (
    <Screen tabs>
      <Heading title="Friends" subtitle="Train together. Pray for each other." />

      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}

      <Card>
        <Eyebrow>Your friend code</Eyebrow>
        <ThemedText style={styles.code} selectable>
          {me?.friend_code ?? '······'}
        </ThemedText>
        <Button
          title="Invite a friend"
          icon={UserPlus}
          disabled={!me}
          onPress={() => me && void Share.share({ message: inviteMessage(me.friend_code) })}
        />
      </Card>

      <Card>
        <Field
          label="Add a friend"
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={6}
          placeholder="Their 6-letter code"
          onSubmitEditing={submitCode}
        />
        <Button title="Send request" variant="secondary" onPress={submitCode} disabled={busy || code.trim().length < 6} />
        {message && (
          <ThemedText type="small" themeColor="textSecondary">
            {message}
          </ThemedText>
        )}
      </Card>

      {incoming.map((f) => (
        <Card key={f.friendship_id}>
          <ThemedText type="cardTitle">{f.display_name} wants to be friends</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            You’ll see each other’s progress, whatever each of you chooses to share.
          </ThemedText>
          <Button title="Accept" onPress={() => act(() => acceptFriend(f.friendship_id))} disabled={busy} />
          <Button title="Decline" variant="ghost" onPress={() => act(() => removeFriend(f.friendship_id))} disabled={busy} />
          <MemberSafety friend={f} busy={busy} act={act} />
        </Card>
      ))}

      {cheers.length > 0 && (
        <Card>
          <Eyebrow>This week</Eyebrow>
          {cheers.map((c, i) => (
            <ThemedText key={i} type="small">
              {c.kind === 'pray' ? `🙏 ${c.sender_name} prayed for you` : `👏 ${c.sender_name} cheered you on`}
              <ThemedText type="small" themeColor="textSecondary">
                {' · '}
                {shortDay(c.created_at)}
              </ThemedText>
            </ThemedText>
          ))}
        </Card>
      )}

      {accepted.length === 0 && incoming.length === 0 && (
        <ThemedText type="small" themeColor="textSecondary">
          No friends yet. Share your code with someone you train or pray with.
        </ThemedText>
      )}

      {accepted.map((f) => (
        <FriendCard key={f.friendship_id} friend={f} busy={busy} act={act} />
      ))}

      {outgoing.map((f) => (
        <Card key={f.friendship_id}>
          <ThemedText type="small" themeColor="textSecondary">
            Waiting for {f.display_name} to accept
          </ThemedText>
          <Button title="Cancel request" variant="ghost" onPress={() => act(() => removeFriend(f.friendship_id))} disabled={busy} />
        </Card>
      ))}

      {me && (
        <Card>
          <Eyebrow>What friends see</Eyebrow>
          <ShareToggle label="My streak" value={me.share_streak} onChange={(v) => changeShare({ share_streak: v })} />
          <ShareToggle
            label="My workouts"
            detail="This week’s count and the last few you finished"
            value={me.share_workouts}
            onChange={(v) => changeShare({ share_workouts: v })}
          />
          <ShareToggle
            label="Days I prayed this week"
            value={me.share_faith}
            onChange={(v) => changeShare({ share_faith: v })}
          />
          <ThemedText type="caption" themeColor="textSecondary">
            Your weight, meals, lifts and Apple Health data are never shared.
          </ThemedText>
        </Card>
      )}
    </Screen>
  );
}

type Act = (run: () => Promise<unknown>) => Promise<void>;

function FriendCard({ friend: f, busy, act }: { friend: FriendRow; busy: boolean; act: Act }) {
  const last = f.recent_workouts?.[0];
  const sharesNothing = f.streak_days == null && f.workouts_this_week == null && f.faith_days_this_week == null;
  const cheer = (kind: CheerKind) => act(() => sendCheer(f.member_id, kind));

  return (
    <Card>
      <ThemedText type="cardTitle">{f.display_name}</ThemedText>
      {sharesNothing ? (
        <ThemedText type="small" themeColor="textSecondary">
          {f.display_name} isn’t sharing progress right now.
        </ThemedText>
      ) : (
        <View style={styles.stats}>
          {f.streak_days != null && <Stat value={`${f.streak_days} 🔥`} label="day streak" />}
          {f.workouts_this_week != null && <Stat value={String(f.workouts_this_week)} label="workouts this week" />}
          {f.faith_days_this_week != null && <Stat value={`${f.faith_days_this_week} 🙏`} label="days prayed" />}
        </View>
      )}
      {last && (
        <ThemedText type="small" themeColor="textSecondary">
          Last workout: {last.title} · {shortDay(last.date)}
        </ThemedText>
      )}
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button
            title={f.cheered_today ? 'Cheered' : 'Cheer'}
            icon={PartyPopper}
            variant="secondary"
            onPress={() => cheer('cheer')}
            disabled={busy || f.cheered_today}
          />
        </View>
        <View style={styles.flex}>
          <Button
            title={f.prayed_today ? 'Prayed' : 'Pray'}
            icon={HandHeart}
            variant="secondary"
            onPress={() => cheer('pray')}
            disabled={busy || f.prayed_today}
          />
        </View>
      </View>
      <MemberSafety friend={f} busy={busy} act={act} />
    </Card>
  );
}

const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: 'name', label: 'Offensive name' },
  { id: 'harassment', label: 'Harassment' },
  { id: 'other', label: 'Something else' },
];

/**
 * Remove, block and report, behind a "More" button. Each takes a second tap to confirm
 * (Alert.alert doesn't work on web). Apple requires block and report for anything people share.
 */
function MemberSafety({ friend: f, busy, act }: { friend: FriendRow; busy: boolean; act: Act }) {
  const [open, setOpen] = useState<'menu' | 'remove' | 'block' | 'report' | 'reported' | null>(null);

  if (!open) return <Button title="More" variant="ghost" onPress={() => setOpen('menu')} />;

  if (open === 'reported') {
    return (
      <ThemedText type="small" themeColor="textSecondary">
        Thanks. We’ll look into it. You can also block {f.display_name} so they can’t find you again.
      </ThemedText>
    );
  }

  if (open === 'remove') {
    return (
      <>
        <ThemedText type="small">Remove {f.display_name}? You’ll stop seeing each other’s progress.</ThemedText>
        <Button title="Yes, remove" variant="secondary" onPress={() => act(() => removeFriend(f.friendship_id))} disabled={busy} />
        <Button title="Cancel" variant="ghost" onPress={() => setOpen(null)} />
      </>
    );
  }

  if (open === 'block') {
    return (
      <>
        <ThemedText type="small">
          Block {f.display_name}? They’re removed, can’t add you again, and their cheers stop showing.
        </ThemedText>
        <Button title="Yes, block" variant="secondary" onPress={() => act(() => blockMember(f.member_id))} disabled={busy} />
        <Button title="Cancel" variant="ghost" onPress={() => setOpen(null)} />
      </>
    );
  }

  if (open === 'report') {
    return (
      <>
        <ThemedText type="small">What’s wrong?</ThemedText>
        {REPORT_REASONS.map((r) => (
          <Button
            key={r.id}
            title={r.label}
            variant="secondary"
            disabled={busy}
            onPress={() =>
              act(async () => {
                await reportMember(f.member_id, r.id);
                setOpen('reported');
              })
            }
          />
        ))}
        <Button title="Cancel" variant="ghost" onPress={() => setOpen(null)} />
      </>
    );
  }

  return (
    <>
      {f.status === 'accepted' && <Button title="Remove friend" variant="secondary" onPress={() => setOpen('remove')} />}
      <Button title="Block" variant="secondary" onPress={() => setOpen('block')} />
      <Button title="Report" variant="secondary" onPress={() => setOpen('report')} />
      <Button title="Close" variant="ghost" onPress={() => setOpen(null)} />
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
      <ThemedText type="caption" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

function ShareToggle({
  label,
  detail,
  value,
  onChange,
}: {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.toggle}>
      <View style={styles.flex}>
        <ThemedText>{label}</ThemedText>
        {detail ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={`Share ${label.toLowerCase()}`}
        trackColor={{ true: theme.accent, false: theme.backgroundSelected }}
      />
    </View>
  );
}

/** "Today", "Yesterday", or a short weekday like "Mon". */
function shortDay(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const days = Math.round((new Date(today.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  code: { ...Type.stat, letterSpacing: 6 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  stat: { minWidth: 90 },
  statValue: Type.statSmall,
  row: { flexDirection: 'row', gap: Spacing.two },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.one },
});
