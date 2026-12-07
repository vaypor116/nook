-- ============================================================================
-- Nook MVP — 0001_schema.sql
-- Core tables, enums, indexes, and triggers
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.nook_role as enum ('owner', 'editor', 'contributor', 'viewer');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.nook_member_status as enum ('active', 'pending');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.contribution_type as enum ('photo', 'video', 'voice', 'text');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.joint_post_layout as enum ('auto_collage', 'story_strip', 'editorial');
exception
  when duplicate_object then null;
end $$;

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

-- 1. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,30}$'),
  constraint profiles_display_name_length check (char_length(trim(display_name)) between 1 and 60)
);

-- 2. Nooks (creative groups)
create table if not exists public.nooks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  cover_url text,
  emoji text not null default '🪴',
  vibe text not null default 'Cozy',
  interest_tags text[] not null default '{}',
  city text,
  country text,
  is_public boolean not null default true,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz NOT NULL default now(),
  constraint nooks_name_length check (char_length(trim(name)) between 2 and 60),
  constraint nooks_slug_format check (slug ~ '^[a-z0-9-]{2,80}$')
);

-- 3. Nook Members (roles + join request status)
create table if not exists public.nook_members (
  id uuid primary key default gen_random_uuid(),
  nook_id uuid not null references public.nooks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.nook_role not null default 'contributor',
  status public.nook_member_status not null default 'active',
  joined_at timestamptz not null default now(),
  unique (nook_id, user_id)
);

-- 4. Invites (shareable join links)
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  nook_id uuid not null references public.nooks(id) on delete cascade,
  code text unique not null default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  role public.nook_role not null default 'contributor',
  created_by uuid not null references public.profiles(id) on delete cascade,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  constraint invites_non_owner_role check (role <> 'owner')
);

-- 5. Contributions (shared Drop Zone items inside a Nook)
create table if not exists public.contributions (
  id uuid primary key default gen_random_uuid(),
  nook_id uuid not null references public.nooks(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  type public.contribution_type not null,
  media_url text,
  thumbnail_url text,
  text_content text,
  duration_sec integer check (duration_sec is null or duration_sec >= 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contributions_content_present check (
    (type = 'text' and text_content is not null and char_length(trim(text_content)) > 0)
    or (type in ('photo', 'video', 'voice') and media_url is not null)
  )
);

-- 6. Joint Posts (stitched collective posts published under the Nook's name)
create table if not exists public.joint_posts (
  id uuid primary key default gen_random_uuid(),
  nook_id uuid not null references public.nooks(id) on delete cascade,
  published_by uuid not null references public.profiles(id) on delete cascade,
  title text,
  caption text,
  layout_type public.joint_post_layout not null default 'auto_collage',
  published_at timestamptz not null default now()
);

-- 7. Joint Post Items (ordered contributions included in a Joint Post)
create table if not exists public.joint_post_items (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.joint_posts(id) on delete cascade,
  contribution_id uuid not null references public.contributions(id) on delete cascade,
  position integer not null default 0,
  span_hint text,
  unique (post_id, contribution_id)
);

-- 8. Reactions (post-level reactions; never displayed as personal clout)
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.joint_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null default 'love' check (reaction_type in ('love', 'warm', 'spark')),
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

-- 9. Follows (users following public Nooks)
create table if not exists public.follows (
  id uuid primary key default gen_random_uuid(),
  nook_id uuid not null references public.nooks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (nook_id, user_id)
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_nooks_public_created on public.nooks (is_public, created_at desc);
create index if not exists idx_nooks_interests on public.nooks using gin (interest_tags);
create index if not exists idx_nooks_location on public.nooks (country, city) where is_public = true;

create index if not exists idx_nook_members_user_status on public.nook_members (user_id, status);
create index if not exists idx_nook_members_nook_status on public.nook_members (nook_id, status);

create index if not exists idx_contributions_nook_created on public.contributions (nook_id, created_at desc);
create index if not exists idx_joint_posts_nook_published on public.joint_posts (nook_id, published_at desc);
create index if not exists idx_joint_posts_published on public.joint_posts (published_at desc);
create index if not exists idx_joint_post_items_post_pos on public.joint_post_items (post_id, position);
create index if not exists idx_reactions_post on public.reactions (post_id);
create index if not exists idx_follows_user on public.follows (user_id);

-- ----------------------------------------------------------------------------
-- Triggers: updated_at + auto-create profile + auto-add owner on Nook create
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_nooks_updated_at on public.nooks;
create trigger trg_nooks_updated_at
  before update on public.nooks
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_contributions_updated_at on public.contributions;
create trigger trg_contributions_updated_at
  before update on public.contributions
  for each row execute function public.handle_updated_at();

-- Create a profile automatically when a new user signs up in auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
  display_name_val text;
begin
  base_username := lower(
    regexp_replace(
      coalesce(
        new.raw_user_meta_data ->> 'username',
        split_part(coalesce(new.email, 'nookuser'), '@', 1)
      ),
      '[^a-z0-9_]',
      '_',
      'g'
    )
  );
  base_username := left(regexp_replace(base_username, '_+', '_', 'g'), 20);
  if char_length(base_username) < 3 then
    base_username := 'nook_' || base_username;
  end if;

  final_username := base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  display_name_val := left(
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(new.email, 'Nook Member'), '@', 1)
    ),
    60
  );

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    final_username,
    display_name_val,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Automatically make the Nook creator an active 'owner' in nook_members
create or replace function public.handle_new_nook_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.nook_members (nook_id, user_id, role, status)
  values (new.id, new.created_by, 'owner', 'active')
  on conflict (nook_id, user_id) do update
    set role = 'owner',
        status = 'active';
  return new;
end;
$$;

drop trigger if exists on_nook_created on public.nooks;
create trigger on_nook_created
  after insert on public.nooks
  for each row execute function public.handle_new_nook_owner();
