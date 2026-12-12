-- Faith for Fitness: accounts kept on the server, and friends who can see each other's progress.
-- Run once in the Supabase SQL Editor (or `npx supabase db push`) after creating the project.
--
-- Privacy model:
--   member_data      everything the app saves, readable only by its owner.
--   shared_progress  the small summary friends see. The app writes only what the member chose
--                    to share (unshared fields are null), and only accepted friends can read it.
--   Weight, food log, lifts and Apple Health data are never written to shared_progress.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.members (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Friend'
    check (char_length(btrim(display_name)) between 1 and 40)
    check (display_name !~* '(https?://|www\.|\.com\y)'),
  friend_code text not null unique check (friend_code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  share_streak boolean not null default true,
  share_workouts boolean not null default true,
  share_faith boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.member_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  profile jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.shared_progress (
  user_id uuid primary key references public.members (id) on delete cascade,
  streak_days int check (streak_days >= 0),
  workouts_this_week int check (workouts_this_week >= 0),
  -- Up to 5 of the latest finished workouts: [{ "title": "Push Day", "date": "2026-12-09T..." }]
  recent_workouts jsonb check (recent_workouts is null or jsonb_typeof(recent_workouts) = 'array'),
  faith_days_this_week int check (faith_days_this_week between 0 and 7),
  updated_at timestamptz not null default now()
);

create table public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references public.members (id) on delete cascade,
  addressee uuid not null references public.members (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee)
);
-- One friendship per pair, whoever asked first.
create unique index friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));

create table public.blocks (
  blocker uuid not null references public.members (id) on delete cascade,
  blocked uuid not null references public.members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);

create table public.cheers (
  id bigint generated always as identity primary key,
  sender uuid not null references public.members (id) on delete cascade,
  recipient uuid not null references public.members (id) on delete cascade,
  kind text not null check (kind in ('cheer', 'pray')),
  day date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  -- One of each kind per friend per day, so nobody gets spammed.
  unique (sender, recipient, kind, day)
);

-- Reports go here for you to read in the Supabase dashboard (Table Editor → reports).
create table public.reports (
  id bigint generated always as identity primary key,
  reporter uuid references public.members (id) on delete set null,
  reported uuid references public.members (id) on delete set null,
  reason text not null check (reason in ('name', 'harassment', 'other')),
  details text check (char_length(details) <= 500),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from friendships f
    where f.status = 'accepted'
      and least(f.requester, f.addressee) = least(a, b)
      and greatest(f.requester, f.addressee) = greatest(a, b)
  ) and not exists (
    select 1 from blocks bl
    where (bl.blocker = a and bl.blocked = b) or (bl.blocker = b and bl.blocked = a)
  );
$$;

-- 6 characters, no 0/O/1/I so codes are easy to read out loud.
create or replace function public.new_friend_code()
returns text
language plpgsql volatile set search_path = public
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from members where friend_code = code);
  end loop;
  return code;
end;
$$;

-- Every new login gets a member row with a friend code.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  wanted text := btrim(coalesce(new.raw_user_meta_data ->> 'name', ''));
begin
  if char_length(wanted) not between 1 and 40 or wanted ~* '(https?://|www\.|\.com\y)' then
    wanted := 'Friend';
  end if;
  insert into members (id, display_name, friend_code) values (new.id, wanted, new_friend_code());
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row level security: nobody reads or writes anything except through these rules.
-- ---------------------------------------------------------------------------

alter table public.members enable row level security;
alter table public.member_data enable row level security;
alter table public.shared_progress enable row level security;
alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.cheers enable row level security;
alter table public.reports enable row level security;

create policy "Read my own member row" on public.members
  for select to authenticated using (id = auth.uid());
-- Only the name and sharing choices can change; the friend code stays fixed.
create policy "Update my own member row" on public.members
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "My saved data" on public.member_data
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "Write my own summary" on public.shared_progress
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Friends read my summary" on public.shared_progress
  for select to authenticated using (public.are_friends(auth.uid(), user_id));

create policy "See my friendships" on public.friendships
  for select to authenticated using (auth.uid() in (requester, addressee));
-- Decline a request, cancel your own, or remove a friend.
create policy "Leave a friendship" on public.friendships
  for delete to authenticated using (auth.uid() in (requester, addressee));

create policy "See who I blocked" on public.blocks
  for select to authenticated using (blocker = auth.uid());
create policy "Unblock" on public.blocks
  for delete to authenticated using (blocker = auth.uid());

create policy "See cheers to or from me" on public.cheers
  for select to authenticated using (auth.uid() in (sender, recipient));
create policy "Cheer a friend" on public.cheers
  for insert to authenticated with check (sender = auth.uid() and public.are_friends(sender, recipient));

create policy "File a report" on public.reports
  for insert to authenticated with check (reporter = auth.uid());

grant select, update (display_name, share_streak, share_workouts, share_faith) on public.members to authenticated;
grant select, insert, update, delete on public.member_data to authenticated;
grant select, insert, update, delete on public.shared_progress to authenticated;
grant select, delete on public.friendships to authenticated;
grant select, delete on public.blocks to authenticated;
grant select, insert on public.cheers to authenticated;
grant insert on public.reports to authenticated;
revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------------------
-- Actions the app calls (each checks who is asking)
-- ---------------------------------------------------------------------------

-- Returns: 'sent', 'accepted' (they had already asked you), 'already', 'self' or 'not_found'.
-- A blocked person gets 'not_found', so blocking can't be detected.
create or replace function public.add_friend(code text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  them uuid;
  existing friendships%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select id into them from members where friend_code = upper(btrim(code));
  if them is null then return 'not_found'; end if;
  if them = me then return 'self'; end if;
  if exists (select 1 from blocks where (blocker = me and blocked = them) or (blocker = them and blocked = me)) then
    return 'not_found';
  end if;

  select * into existing from friendships
  where least(requester, addressee) = least(me, them) and greatest(requester, addressee) = greatest(me, them);

  if found then
    if existing.status = 'accepted' then return 'already'; end if;
    if existing.addressee = me then
      update friendships set status = 'accepted' where id = existing.id;
      return 'accepted';
    end if;
    return 'already';
  end if;

  insert into friendships (requester, addressee) values (me, them);
  return 'sent';
end;
$$;

create or replace function public.accept_friend(request_id bigint)
returns void
language sql security definer set search_path = public
as $$
  update friendships set status = 'accepted'
  where id = request_id and addressee = auth.uid() and status = 'pending';
$$;

-- Blocking also ends the friendship and any request between you.
create or replace function public.block_member(other uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
begin
  if me is null or other = me then return; end if;
  insert into blocks (blocker, blocked) values (me, other) on conflict do nothing;
  delete from friendships
  where least(requester, addressee) = least(me, other) and greatest(requester, addressee) = greatest(me, other);
end;
$$;

-- Friends, requests and each friend's shared summary in one call.
create or replace function public.friends_overview()
returns table (
  friendship_id bigint,
  member_id uuid,
  display_name text,
  status text,
  incoming boolean,
  streak_days int,
  workouts_this_week int,
  recent_workouts jsonb,
  faith_days_this_week int,
  progress_updated_at timestamptz,
  cheered_today boolean,
  prayed_today boolean
)
language sql stable security definer set search_path = public
as $$
  select
    f.id,
    m.id,
    m.display_name,
    f.status,
    f.addressee = auth.uid(),
    case when f.status = 'accepted' then p.streak_days end,
    case when f.status = 'accepted' then p.workouts_this_week end,
    case when f.status = 'accepted' then p.recent_workouts end,
    case when f.status = 'accepted' then p.faith_days_this_week end,
    case when f.status = 'accepted' then p.updated_at end,
    exists (select 1 from cheers c where c.sender = auth.uid() and c.recipient = m.id and c.kind = 'cheer'
            and c.day = (now() at time zone 'utc')::date),
    exists (select 1 from cheers c where c.sender = auth.uid() and c.recipient = m.id and c.kind = 'pray'
            and c.day = (now() at time zone 'utc')::date)
  from friendships f
  join members m on m.id = case when f.requester = auth.uid() then f.addressee else f.requester end
  left join shared_progress p on p.user_id = m.id
  where auth.uid() in (f.requester, f.addressee)
  order by f.status desc, m.display_name;
$$;

-- Cheers and prayers you got in the last 7 days, newest first.
create or replace function public.recent_cheers()
returns table (sender_name text, kind text, created_at timestamptz)
language sql stable security definer set search_path = public
as $$
  select m.display_name, c.kind, c.created_at
  from cheers c
  join members m on m.id = c.sender
  where c.recipient = auth.uid()
    and c.created_at > now() - interval '7 days'
    and not exists (select 1 from blocks b where b.blocker = auth.uid() and b.blocked = c.sender)
  order by c.created_at desc
  limit 20;
$$;

-- Required by the App Store: deletes the login and everything tied to it (cascades to every table above).
create or replace function public.delete_my_account()
returns void
language sql security definer set search_path = public
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke execute on function public.are_friends(uuid, uuid), public.new_friend_code(), public.handle_new_user(),
  public.add_friend(text), public.accept_friend(bigint), public.block_member(uuid), public.friends_overview(),
  public.recent_cheers(), public.delete_my_account() from public, anon;
grant execute on function public.add_friend(text), public.accept_friend(bigint), public.block_member(uuid),
  public.friends_overview(), public.recent_cheers(), public.delete_my_account(), public.are_friends(uuid, uuid)
  to authenticated;
