-- =============================================================
-- JudgeMe — Supabase database schema
-- Run this whole file once in: Supabase Dashboard → SQL Editor
-- =============================================================

-- ---------- USERS ----------
-- Mirrors Supabase Auth. A trigger below auto-creates a row here
-- every time someone signs up.
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  username text unique,
  avatar_color text default '#EF4444',  -- red initial circle by default
  created_at timestamptz default now(),
  is_ad_free boolean default false
);

-- ---------- CASES ----------
create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  case_number integer not null default 0,   -- set by trigger below
  category text not null default 'Other',
  side_a_text text not null,
  side_b_text text not null,
  winner text not null check (winner in ('A','B','TIE')),
  verdict_summary text,
  full_verdict text,
  side_a_rights jsonb default '[]',
  side_b_rights jsonb default '[]',
  improvements jsonb default '[]',
  score_a integer check (score_a between 1 and 10),
  score_b integer check (score_b between 1 and 10),
  created_at timestamptz default now()
);

create index if not exists cases_user_created_idx on public.cases (user_id, created_at desc);

-- ---------- TRIGGER: per-user case numbering ----------
-- Each user gets their own personal Case #1, #2, #3...
create or replace function public.set_case_number()
returns trigger language plpgsql security definer as $$
begin
  select coalesce(max(case_number), 0) + 1
    into new.case_number
    from public.cases
    where user_id = new.user_id;
  return new;
end $$;

drop trigger if exists trg_set_case_number on public.cases;
create trigger trg_set_case_number
  before insert on public.cases
  for each row execute function public.set_case_number();

-- ---------- TRIGGER: auto-create a profile on signup ----------
-- Copies the username chosen at signup into public.users.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, username, avatar_color)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'username',
      split_part(new.email, '@', 1)        -- fallback: email prefix
    ),
    '#EF4444'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- LEADERBOARD VIEWS ----------
-- Rules:
--   * win_rate = (wins + 0.5 * ties) / total_cases * 100
--   * minimum 3 cases to appear (prevents gaming with 1 win)
--   * the user always submits Side A, so winner 'A' = a win
create or replace view public.leaderboard as
select
  u.id as user_id,
  u.username,
  u.avatar_color,
  count(c.id)::int as total_cases,
  count(*) filter (where c.winner = 'A')::int as wins,
  round(
    (count(*) filter (where c.winner = 'A')
     + 0.5 * count(*) filter (where c.winner = 'TIE'))
    / count(c.id)::numeric * 100, 1
  ) as win_rate
from public.users u
join public.cases c on c.user_id = u.id
group by u.id, u.username, u.avatar_color
having count(c.id) >= 3
order by win_rate desc, total_cases desc;

-- Same view, but only counting the last 7 days of cases.
create or replace view public.leaderboard_week as
select
  u.id as user_id,
  u.username,
  u.avatar_color,
  count(c.id)::int as total_cases,
  count(*) filter (where c.winner = 'A')::int as wins,
  round(
    (count(*) filter (where c.winner = 'A')
     + 0.5 * count(*) filter (where c.winner = 'TIE'))
    / count(c.id)::numeric * 100, 1
  ) as win_rate
from public.users u
join public.cases c on c.user_id = u.id
where c.created_at >= now() - interval '7 days'
group by u.id, u.username, u.avatar_color
having count(c.id) >= 3
order by win_rate desc, total_cases desc;

-- ---------- ROW LEVEL SECURITY ----------
-- The mobile app only uses the anon key for auth; all data access
-- goes through the backend (service role, which bypasses RLS).
-- RLS is still enabled so the anon key can't read anything directly.
alter table public.users enable row level security;
alter table public.cases enable row level security;

-- Users may read their own profile row (handy for future features).
drop policy if exists "read own profile" on public.users;
create policy "read own profile" on public.users
  for select using (auth.uid() = id);

-- Users may read their own cases.
drop policy if exists "read own cases" on public.cases;
create policy "read own cases" on public.cases
  for select using (auth.uid() = user_id);
