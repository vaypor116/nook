-- ============================================================================
-- Nook — 0006_checkins_safety_limits.sql
-- 1. Weekly check-ins (Focus on Monday, Finish on Friday), private to a Nook.
-- 2. Safety: reports (with a daily limit) and personal blocks.
-- 3. Nook size cap (30 active members).
-- Safe to run more than once.
-- ============================================================================

-- 1. Check-ins ---------------------------------------------------------------
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  nook_id uuid not null references public.nooks(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  kind text not null check (kind in ('focus', 'finish')),
  body text not null check (char_length(btrim(body)) between 1 and 280),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (nook_id, author_id, week_start, kind)
);

create index if not exists checkins_nook_week_idx
  on public.checkins (nook_id, week_start);
create index if not exists checkins_author_idx
  on public.checkins (author_id, week_start);

drop trigger if exists trg_checkins_updated_at on public.checkins;
create trigger trg_checkins_updated_at
  before update on public.checkins
  for each row execute function public.handle_updated_at();

alter table public.checkins enable row level security;

drop policy if exists "checkins_select_members" on public.checkins;
create policy "checkins_select_members"
  on public.checkins for select
  using (public.is_nook_member(nook_id, auth.uid()));

drop policy if exists "checkins_insert_own" on public.checkins;
create policy "checkins_insert_own"
  on public.checkins for insert
  to authenticated
  with check (
    auth.uid() = author_id
    and public.has_nook_role(
      nook_id,
      array['owner', 'editor', 'contributor']::public.nook_role[],
      auth.uid()
    )
  );

drop policy if exists "checkins_update_own" on public.checkins;
create policy "checkins_update_own"
  on public.checkins for update
  to authenticated
  using (auth.uid() = author_id)
  with check (
    auth.uid() = author_id
    and public.has_nook_role(
      nook_id,
      array['owner', 'editor', 'contributor']::public.nook_role[],
      auth.uid()
    )
  );

drop policy if exists "checkins_delete_own" on public.checkins;
create policy "checkins_delete_own"
  on public.checkins for delete
  to authenticated
  using (auth.uid() = author_id);

-- 2a. Reports ----------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null
    check (target_type in ('post', 'contribution', 'nook', 'profile', 'checkin')),
  target_id uuid not null,
  nook_id uuid references public.nooks(id) on delete set null,
  reason text not null
    check (reason in ('spam', 'harassment', 'hate', 'sexual', 'violence',
                      'self_harm', 'impersonation', 'other')),
  details text check (details is null or char_length(details) <= 500),
  status text not null default 'open'
    check (status in ('open', 'reviewing', 'actioned', 'dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists reports_status_idx
  on public.reports (status, created_at desc);

alter table public.reports enable row level security;

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own"
  on public.reports for select
  to authenticated
  using (auth.uid() = reporter_id);

-- At most 20 reports per person per day, to blunt report-spam.
create or replace function public.limit_reports_per_day()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    select count(*) from public.reports
    where reporter_id = new.reporter_id
      and created_at > now() - interval '24 hours'
  ) >= 20 then
    raise exception 'You have sent a lot of reports today. Please try again tomorrow.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_reports_daily_limit on public.reports;
create trigger trg_reports_daily_limit
  before insert on public.reports
  for each row execute function public.limit_reports_per_day();

-- 2b. Blocks -----------------------------------------------------------------
create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table public.blocks enable row level security;

drop policy if exists "blocks_select_own" on public.blocks;
create policy "blocks_select_own"
  on public.blocks for select
  to authenticated
  using (auth.uid() = blocker_id);

drop policy if exists "blocks_insert_own" on public.blocks;
create policy "blocks_insert_own"
  on public.blocks for insert
  to authenticated
  with check (auth.uid() = blocker_id);

drop policy if exists "blocks_delete_own" on public.blocks;
create policy "blocks_delete_own"
  on public.blocks for delete
  to authenticated
  using (auth.uid() = blocker_id);

-- 3. Nook size cap -----------------------------------------------------------
create or replace function public.nook_member_limit()
returns integer
language sql
immutable
as $$
  select 30;
$$;

create or replace function public.enforce_nook_member_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if new.status <> 'active' then
    return new;
  end if;

  -- Already active and only changing something else (e.g. role): fine.
  if tg_op = 'UPDATE' and old.status = 'active' then
    return new;
  end if;

  select count(*) into v_count
  from public.nook_members
  where nook_id = new.nook_id
    and status = 'active'
    and id <> new.id;

  if v_count >= public.nook_member_limit() then
    raise exception 'This Nook is full (% members is the limit).', public.nook_member_limit();
  end if;

  return new;
end;
$$;

drop trigger if exists trg_nook_members_limit on public.nook_members;
create trigger trg_nook_members_limit
  before insert or update of status on public.nook_members
  for each row execute function public.enforce_nook_member_limit();
