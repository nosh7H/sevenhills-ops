-- Seven Hills Ops — database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run.

create extension if not exists pgcrypto;

-- Staff profiles (one per login). Only invited users can log in.
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  role text default 'Staff',
  theme text default 'studio',
  created_at timestamptz default now()
);

create table if not exists tasks (
  id text primary key default 't' || substr(md5(random()::text), 1, 10),
  title text not null,
  phase text,
  owners text[] default '{}',
  start_date date,
  due_date date,
  status text default 'todo' check (status in ('todo','started','roadblock','done')),
  tags text[] default '{}',
  notes text default '',
  block text default '',
  repeat text default '',
  series text,
  created_by text,
  created_at timestamptz default now(),
  updated_by text,
  updated_at timestamptz default now()
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  task_id text references tasks on delete cascade,
  by_name text,
  author uuid default auth.uid(),
  body text not null,
  created_at timestamptz default now()
);

create table if not exists activity (
  id uuid primary key default gen_random_uuid(),
  by_name text,
  body text,
  task_id text,
  created_at timestamptz default now()
);

create table if not exists money (
  id text primary key default 'm' || substr(md5(random()::text), 1, 10),
  item text,
  cat text,
  est numeric default 0,
  cost_type text default 'One-time',
  pri text default 'Nice-to-have',
  status text default '',
  actual numeric,
  owner text default '',
  notes text default '',
  sort int default 0
);

create table if not exists settings (
  key text primary key,
  value jsonb
);

-- Creators (and the brand account itself, is_brand = true)
create table if not exists creators (
  id text primary key default 'c' || substr(md5(random()::text), 1, 10),
  name text not null,
  twitch text default '',
  youtube text default '',
  tiktok text default '',
  x text default '',
  instagram text default '',
  status text default 'Not Contacted',
  games text default '',
  content_type text default '',
  schedule text default '',
  local text default '',
  owner text default '',
  notes text default '',
  bio text default '',
  color text default '#805ff6',
  is_brand boolean default false,
  created_at timestamptz default now()
);

-- One row per creator, platform and day. Filled by the daily GitHub Action or by hand.
create table if not exists stats (
  id uuid primary key default gen_random_uuid(),
  creator_id text references creators on delete cascade,
  platform text not null,
  day date not null default current_date,
  followers bigint,
  avg_viewers numeric,
  source text default 'manual',
  created_at timestamptz default now(),
  unique (creator_id, platform, day)
);

-- Live viewer samples, used to work out average viewers when TwitchTracker has none
create table if not exists live_samples (
  id uuid primary key default gen_random_uuid(),
  creator_id text references creators on delete cascade,
  at timestamptz default now(),
  viewers int
);

create table if not exists recruits (
  id text primary key default 'r' || substr(md5(random()::text), 1, 10),
  game text not null,
  kind text default 'player',
  name text not null,
  status text default 'Not Contacted',
  owner text default '',
  role text default '',
  rank text default '',
  discord text default '',
  region text default '',
  last_contact date,
  link text default '',
  found_on text default '',
  x text default '',
  notes text default ''
);

-- Security: only signed-in staff (users with a profile) can read or write anything.
create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid()) $$;

alter table profiles enable row level security;
drop policy if exists "staff read profiles" on profiles;
create policy "staff read profiles" on profiles for select to authenticated using (true);
drop policy if exists "own profile insert" on profiles;
create policy "own profile insert" on profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "own profile update" on profiles;
create policy "own profile update" on profiles for update to authenticated using (id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['tasks','comments','activity','money','settings','creators','stats','live_samples','recruits'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "staff all" on %I', t);
    execute format('create policy "staff all" on %I for all to authenticated using (is_staff()) with check (is_staff())', t);
  end loop;
end $$;

-- Live updates so everyone sees changes instantly
do $$
declare t text;
begin
  foreach t in array array['tasks','comments','activity','money','settings','creators','stats','recruits','profiles'] loop
    begin
      execute format('alter publication supabase_realtime add table %I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- v2: where a player was found and their X account
alter table recruits add column if not exists found_on text default '';
alter table recruits add column if not exists x text default '';

-- v3: repeating tasks
alter table tasks add column if not exists repeat text default '';
alter table tasks add column if not exists series text;

-- v3: Discord roadblock pings (instant, from the database itself)
-- After running this file, save your Discord webhook once:
--   insert into private.config (key, value) values ('discord_webhook', 'https://discord.com/api/webhooks/...')
--   on conflict (key) do update set value = excluded.value;
create extension if not exists pg_net;
create schema if not exists private;
create table if not exists private.config (key text primary key, value text);
revoke all on schema private from anon, authenticated;

create or replace function private.ping_roadblock() returns trigger
language plpgsql security definer set search_path = public, private as $$
declare hook text; msg text;
begin
  if new.status = 'roadblock' and coalesce(old.status, '') <> 'roadblock' then
    select value into hook from private.config where key = 'discord_webhook';
    if hook is null or hook = '' then return new; end if;
    msg := ':rotating_light: **Roadblock** — ' || new.title
        || E'\n' || coalesce(array_to_string(new.owners, ', '), 'Unassigned')
        || case when coalesce(new.block, '') <> '' then ' · ' || new.block else '' end
        || case when new.updated_by is not null then E'\n_flagged by ' || new.updated_by || '_' else '' end;
    perform net.http_post(url := hook, body := jsonb_build_object('content', left(msg, 1900)), headers := '{"Content-Type":"application/json"}'::jsonb);
  end if;
  return new;
end $$;

drop trigger if exists tasks_roadblock_ping on tasks;
create trigger tasks_roadblock_ping after insert or update of status, block on tasks
for each row execute function private.ping_roadblock();

-- v4: media kit bio
alter table creators add column if not exists bio text default '';

-- v5: Notes (pinned links and notes)
create table if not exists notes (
  id text primary key default 'n' || substr(md5(random()::text), 1, 10),
  title text default '',
  body text default '',
  url text default '',
  area text default '',
  pinned boolean default false,
  sort int default 0,
  created_by text,
  created_at timestamptz default now(),
  updated_by text,
  updated_at timestamptz default now()
);
alter table notes enable row level security;
drop policy if exists "staff all" on notes;
create policy "staff all" on notes for all to authenticated using (is_staff()) with check (is_staff());
do $$ begin alter publication supabase_realtime add table notes; exception when duplicate_object then null; end $$;

-- v6: Ledger (what we owe, when, and what's paid; repeating subscriptions)
create table if not exists ledger (
  id text primary key default 'l' || substr(md5(random()::text), 1, 10),
  item text not null,
  payee text default '',
  category text default '',
  amount numeric default 0,
  due_date date,
  repeat text default '',
  series text,
  status text default 'due' check (status in ('due','paid')),
  paid_date date,
  method text default '',
  owner text default '',
  proof_url text default '',
  notes text default '',
  created_by text,
  created_at timestamptz default now(),
  updated_by text,
  updated_at timestamptz default now()
);
alter table ledger enable row level security;
drop policy if exists "staff all" on ledger;
create policy "staff all" on ledger for all to authenticated using (is_staff()) with check (is_staff());
do $$ begin alter publication supabase_realtime add table ledger; exception when duplicate_object then null; end $$;

-- Admins can change anyone's role from Settings
drop policy if exists "admin update profiles" on profiles;
create policy "admin update profiles" on profiles for update to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('Founder','Admin')));

-- v7: lock down roles and settings
-- Only admins (Founder/Admin) can give anyone a role or change site-wide settings.
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role in ('Founder','Admin')) $$;

-- New profiles always start as Staff, and each name can only be taken once
drop policy if exists "own profile insert" on profiles;
create policy "own profile insert" on profiles for insert to authenticated
  with check (id = auth.uid() and coalesce(role,'Staff') = 'Staff');
create unique index if not exists profiles_name_unique on profiles (lower(name));

-- Nobody can change a role (their own included) unless they're an admin
create or replace function guard_role_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not is_admin() then
    raise exception 'Only an admin can change roles';
  end if;
  return new;
end $$;
drop trigger if exists profiles_role_guard on profiles;
create trigger profiles_role_guard before update on profiles for each row execute function guard_role_change();

drop policy if exists "admin update profiles" on profiles;
create policy "admin update profiles" on profiles for update to authenticated using (is_admin());

-- Everyone can read settings; only admins can change them
drop policy if exists "staff all" on settings;
drop policy if exists "staff read settings" on settings;
drop policy if exists "admin write settings" on settings;
create policy "staff read settings" on settings for select to authenticated using (is_staff());
create policy "admin write settings" on settings for all to authenticated using (is_admin()) with check (is_admin());

-- After you sign in and pick your name for the first time, make yourself Founder once:
--   update profiles set role = 'Founder' where name = 'Nosh';

-- v8: helper functions can't be called from the public API without signing in
revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.guard_role_change() from public, anon, authenticated;

-- v9: team chat (General, Ideas, Weekly updates) and richer notes (docs + link lists)
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'general',
  body text not null check (length(body) <= 8000),
  by_name text,
  author uuid not null default auth.uid() references auth.users on delete set null,
  created_at timestamptz default now(),
  edited_at timestamptz
);
create index if not exists messages_channel_time on messages (channel, created_at desc);
alter table messages enable row level security;
drop policy if exists "staff read messages" on messages;
drop policy if exists "staff post messages" on messages;
drop policy if exists "own edit messages" on messages;
drop policy if exists "own or admin delete messages" on messages;
create policy "staff read messages" on messages for select to authenticated using (is_staff());
create policy "staff post messages" on messages for insert to authenticated with check (is_staff() and author = auth.uid());
create policy "own edit messages" on messages for update to authenticated using (author = auth.uid()) with check (author = auth.uid());
create policy "own or admin delete messages" on messages for delete to authenticated using (author = auth.uid() or is_admin());
do $$ begin alter publication supabase_realtime add table messages; exception when duplicate_object then null; end $$;
alter table messages replica identity full;
alter table notes add column if not exists kind text default 'note';
alter table notes add column if not exists links jsonb default '[]'::jsonb;
alter table notes add column if not exists doc text default '';
