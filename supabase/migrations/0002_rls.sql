-- ============================================================================
-- Nook MVP — 0002_rls.sql
-- Security-definer membership helpers, table RLS policies, RPCs, and Storage RLS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Security Definer Helpers (prevent recursive RLS queries on nook_members)
-- ----------------------------------------------------------------------------

create or replace function public.is_nook_member(
  p_nook_id uuid,
  p_user_id uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_user_id is null then false
    else exists (
      select 1
      from public.nook_members nm
      where nm.nook_id = p_nook_id
        and nm.user_id = p_user_id
        and nm.status = 'active'
    )
  end;
$$;

create or replace function public.has_nook_role(
  p_nook_id uuid,
  p_roles public.nook_role[],
  p_user_id uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_user_id is null then false
    else exists (
      select 1
      from public.nook_members nm
      where nm.nook_id = p_nook_id
        and nm.user_id = p_user_id
        and nm.status = 'active'
        and nm.role = any(p_roles)
    )
  end;
$$;

create or replace function public.can_view_nook(
  p_nook_id uuid,
  p_user_id uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.nooks n
    where n.id = p_nook_id
      and (
        n.is_public = true
        or (p_user_id is not null and n.created_by = p_user_id)
        or public.is_nook_member(n.id, p_user_id)
      )
  );
$$;

create or replace function public.can_view_joint_post(
  p_post_id uuid,
  p_user_id uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.joint_posts jp
    where jp.id = p_post_id
      and public.can_view_nook(jp.nook_id, p_user_id)
  );
$$;

-- ----------------------------------------------------------------------------
-- Enable RLS on every table
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.nooks enable row level security;
alter table public.nook_members enable row level security;
alter table public.invites enable row level security;
alter table public.contributions enable row level security;
alter table public.joint_posts enable row level security;
alter table public.joint_post_items enable row level security;
alter table public.reactions enable row level security;
alter table public.follows enable row level security;

-- ----------------------------------------------------------------------------
-- Policies: profiles
-- ----------------------------------------------------------------------------
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all"
  on public.profiles for select
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- Policies: nooks
-- ----------------------------------------------------------------------------
drop policy if exists "nooks_select_public_or_member" on public.nooks;
create policy "nooks_select_public_or_member"
  on public.nooks for select
  using (
    is_public = true
    or created_by = auth.uid()
    or public.is_nook_member(id, auth.uid())
  );

drop policy if exists "nooks_insert_authenticated" on public.nooks;
create policy "nooks_insert_authenticated"
  on public.nooks for insert
  to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "nooks_update_owner" on public.nooks;
create policy "nooks_update_owner"
  on public.nooks for update
  to authenticated
  using (public.has_nook_role(id, array['owner']::public.nook_role[], auth.uid()))
  with check (public.has_nook_role(id, array['owner']::public.nook_role[], auth.uid()));

drop policy if exists "nooks_delete_owner" on public.nooks;
create policy "nooks_delete_owner"
  on public.nooks for delete
  to authenticated
  using (public.has_nook_role(id, array['owner']::public.nook_role[], auth.uid()));

-- ----------------------------------------------------------------------------
-- Policies: nook_members (non-recursive via security definer helpers)
-- ----------------------------------------------------------------------------
drop policy if exists "nook_members_select_visible" on public.nook_members;
create policy "nook_members_select_visible"
  on public.nook_members for select
  using (
    user_id = auth.uid()
    or (status = 'active' and public.can_view_nook(nook_id, auth.uid()))
    or public.has_nook_role(nook_id, array['owner']::public.nook_role[], auth.uid())
  );

drop policy if exists "nook_members_insert_request_or_owner" on public.nook_members;
create policy "nook_members_insert_request_or_owner"
  on public.nook_members for insert
  to authenticated
  with check (
    public.has_nook_role(nook_id, array['owner']::public.nook_role[], auth.uid())
    or (
      auth.uid() = user_id
      and role = 'viewer'
      and status = 'pending'
      and exists (
        select 1 from public.nooks n
        where n.id = nook_id and n.is_public = true
      )
    )
  );

drop policy if exists "nook_members_update_owner_only" on public.nook_members;
create policy "nook_members_update_owner_only"
  on public.nook_members for update
  to authenticated
  using (public.has_nook_role(nook_id, array['owner']::public.nook_role[], auth.uid()))
  with check (public.has_nook_role(nook_id, array['owner']::public.nook_role[], auth.uid()));

drop policy if exists "nook_members_delete_owner_only" on public.nook_members;
create policy "nook_members_delete_owner_only"
  on public.nook_members for delete
  to authenticated
  using (public.has_nook_role(nook_id, array['owner']::public.nook_role[], auth.uid()));

-- ----------------------------------------------------------------------------
-- Policies: invites
-- ----------------------------------------------------------------------------
drop policy if exists "invites_select_owner_or_editor" on public.invites;
create policy "invites_select_owner_or_editor"
  on public.invites for select
  to authenticated
  using (
    public.has_nook_role(nook_id, array['owner', 'editor']::public.nook_role[], auth.uid())
  );

drop policy if exists "invites_insert_owner" on public.invites;
create policy "invites_insert_owner"
  on public.invites for insert
  to authenticated
  with check (
    auth.uid() = created_by
    and public.has_nook_role(nook_id, array['owner']::public.nook_role[], auth.uid())
  );

drop policy if exists "invites_delete_owner" on public.invites;
create policy "invites_delete_owner"
  on public.invites for delete
  to authenticated
  using (
    public.has_nook_role(nook_id, array['owner']::public.nook_role[], auth.uid())
  );

-- ----------------------------------------------------------------------------
-- Policies: contributions (Drop Zone)
-- ----------------------------------------------------------------------------
drop policy if exists "contributions_select_visible" on public.contributions;
create policy "contributions_select_visible"
  on public.contributions for select
  using (public.can_view_nook(nook_id, auth.uid()));

drop policy if exists "contributions_insert_member" on public.contributions;
create policy "contributions_insert_member"
  on public.contributions for insert
  to authenticated
  with check (
    auth.uid() = author_id
    and public.has_nook_role(
      nook_id,
      array['owner', 'editor', 'contributor']::public.nook_role[],
      auth.uid()
    )
  );

drop policy if exists "contributions_update_own" on public.contributions;
create policy "contributions_update_own"
  on public.contributions for update
  to authenticated
  using (
    auth.uid() = author_id
    and public.is_nook_member(nook_id, auth.uid())
  )
  with check (
    auth.uid() = author_id
    and public.is_nook_member(nook_id, auth.uid())
  );

drop policy if exists "contributions_delete_own" on public.contributions;
create policy "contributions_delete_own"
  on public.contributions for delete
  to authenticated
  using (
    auth.uid() = author_id
    and public.is_nook_member(nook_id, auth.uid())
  );

-- ----------------------------------------------------------------------------
-- Policies: joint_posts
-- ----------------------------------------------------------------------------
drop policy if exists "joint_posts_select_visible" on public.joint_posts;
create policy "joint_posts_select_visible"
  on public.joint_posts for select
  using (public.can_view_nook(nook_id, auth.uid()));

drop policy if exists "joint_posts_insert_owner_or_editor" on public.joint_posts;
create policy "joint_posts_insert_owner_or_editor"
  on public.joint_posts for insert
  to authenticated
  with check (
    auth.uid() = published_by
    and public.has_nook_role(nook_id, array['owner', 'editor']::public.nook_role[], auth.uid())
  );

drop policy if exists "joint_posts_update_owner_or_editor" on public.joint_posts;
create policy "joint_posts_update_owner_or_editor"
  on public.joint_posts for update
  to authenticated
  using (public.has_nook_role(nook_id, array['owner', 'editor']::public.nook_role[], auth.uid()))
  with check (public.has_nook_role(nook_id, array['owner', 'editor']::public.nook_role[], auth.uid()));

drop policy if exists "joint_posts_delete_owner_or_editor" on public.joint_posts;
create policy "joint_posts_delete_owner_or_editor"
  on public.joint_posts for delete
  to authenticated
  using (public.has_nook_role(nook_id, array['owner', 'editor']::public.nook_role[], auth.uid()));

-- ----------------------------------------------------------------------------
-- Policies: joint_post_items
-- ----------------------------------------------------------------------------
drop policy if exists "joint_post_items_select_visible" on public.joint_post_items;
create policy "joint_post_items_select_visible"
  on public.joint_post_items for select
  using (public.can_view_joint_post(post_id, auth.uid()));

drop policy if exists "joint_post_items_insert_owner_or_editor" on public.joint_post_items;
create policy "joint_post_items_insert_owner_or_editor"
  on public.joint_post_items for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.joint_posts jp
      join public.contributions c on c.id = contribution_id
      where jp.id = post_id
        and c.nook_id = jp.nook_id
        and public.has_nook_role(jp.nook_id, array['owner', 'editor']::public.nook_role[], auth.uid())
    )
  );

drop policy if exists "joint_post_items_update_owner_or_editor" on public.joint_post_items;
create policy "joint_post_items_update_owner_or_editor"
  on public.joint_post_items for update
  to authenticated
  using (
    exists (
      select 1 from public.joint_posts jp
      where jp.id = post_id
        and public.has_nook_role(jp.nook_id, array['owner', 'editor']::public.nook_role[], auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.joint_posts jp
      where jp.id = post_id
        and public.has_nook_role(jp.nook_id, array['owner', 'editor']::public.nook_role[], auth.uid())
    )
  );

drop policy if exists "joint_post_items_delete_owner_or_editor" on public.joint_post_items;
create policy "joint_post_items_delete_owner_or_editor"
  on public.joint_post_items for delete
  to authenticated
  using (
    exists (
      select 1 from public.joint_posts jp
      where jp.id = post_id
        and public.has_nook_role(jp.nook_id, array['owner', 'editor']::public.nook_role[], auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- Policies: reactions (no individual liker exposure; aggregate via RPC)
-- ----------------------------------------------------------------------------
drop policy if exists "reactions_select_own" on public.reactions;
create policy "reactions_select_own"
  on public.reactions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "reactions_insert_own" on public.reactions;
create policy "reactions_insert_own"
  on public.reactions for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and public.can_view_joint_post(post_id, auth.uid())
  );

drop policy if exists "reactions_update_own" on public.reactions;
create policy "reactions_update_own"
  on public.reactions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "reactions_delete_own" on public.reactions;
create policy "reactions_delete_own"
  on public.reactions for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Policies: follows
-- ----------------------------------------------------------------------------
drop policy if exists "follows_select_own" on public.follows;
create policy "follows_select_own"
  on public.follows for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "follows_insert_own" on public.follows;
create policy "follows_insert_own"
  on public.follows for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and public.can_view_nook(nook_id, auth.uid())
  );

drop policy if exists "follows_delete_own" on public.follows;
create policy "follows_delete_own"
  on public.follows for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Secure RPCs for Invites, Nook-level Reaction Counts, and Weekly Moments
-- ----------------------------------------------------------------------------

-- Aggregate Nook-level reactions ("12 people loved this") without exposing user_ids
create or replace function public.get_post_reaction_summaries(p_post_ids uuid[])
returns table (
  post_id uuid,
  total_count bigint,
  viewer_has_reacted boolean,
  viewer_reaction_type text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    jp.id as post_id,
    count(r.id)::bigint as total_count,
    bool_or(r.user_id = auth.uid()) as viewer_has_reacted,
    max(case when r.user_id = auth.uid() then r.reaction_type else null end) as viewer_reaction_type
  from public.joint_posts jp
  left join public.reactions r on r.post_id = jp.id
  where jp.id = any(p_post_ids)
    and public.can_view_nook(jp.nook_id, auth.uid())
  group by jp.id;
$$;

-- Safe invite preview for /invite/[code] before joining or signing in
create or replace function public.get_invite_preview(p_code text)
returns table (
  invite_id uuid,
  nook_id uuid,
  nook_name text,
  nook_description text,
  nook_emoji text,
  nook_vibe text,
  nook_cover_url text,
  is_public boolean,
  member_count bigint,
  granted_role public.nook_role,
  inviter_name text,
  is_valid boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    i.id as invite_id,
    n.id as nook_id,
    n.name as nook_name,
    n.description as nook_description,
    n.emoji as nook_emoji,
    n.vibe as nook_vibe,
    n.cover_url as nook_cover_url,
    n.is_public,
    (
      select count(*)::bigint
      from public.nook_members nm
      where nm.nook_id = n.id and nm.status = 'active'
    ) as member_count,
    i.role as granted_role,
    p.display_name as inviter_name,
    (
      (i.expires_at is null or i.expires_at > now())
      and (i.max_uses is null or i.uses_count < i.max_uses)
    ) as is_valid
  from public.invites i
  join public.nooks n on n.id = i.nook_id
  join public.profiles p on p.id = i.created_by
  where i.code = p_code
  limit 1;
$$;

-- Atomically validate and accept an invite link
create or replace function public.accept_invite(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_invite public.invites%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required to accept invite';
  end if;

  select * into v_invite
  from public.invites
  where code = p_code
  for update;

  if not found then
    raise exception 'Invite not found';
  end if;

  if v_invite.expires_at is not null and v_invite.expires_at <= now() then
    raise exception 'Invite has expired';
  end if;

  if v_invite.max_uses is not null and v_invite.uses_count >= v_invite.max_uses then
    raise exception 'Invite has reached its usage limit';
  end if;

  insert into public.nook_members (nook_id, user_id, role, status)
  values (v_invite.nook_id, v_user_id, v_invite.role, 'active')
  on conflict (nook_id, user_id) do update
    set status = 'active',
        role = case
          when public.nook_members.role = 'owner' then 'owner'::public.nook_role
          else excluded.role
        end;

  update public.invites
  set uses_count = uses_count + 1
  where id = v_invite.id;

  return v_invite.nook_id;
end;
$$;

revoke all on function public.accept_invite(text) from public;
grant execute on function public.accept_invite(text) to authenticated;

-- Weekly Nook Moment: top-reacted joint post in the last 7 days (or latest post)
create or replace function public.get_weekly_nook_moment(p_nook_id uuid)
returns table (
  post_id uuid,
  nook_id uuid,
  title text,
  caption text,
  layout_type public.joint_post_layout,
  published_at timestamptz,
  reaction_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    jp.id as post_id,
    jp.nook_id,
    jp.title,
    jp.caption,
    jp.layout_type,
    jp.published_at,
    count(r.id)::bigint as reaction_count
  from public.joint_posts jp
  left join public.reactions r on r.post_id = jp.id
  where jp.nook_id = p_nook_id
    and public.can_view_nook(jp.nook_id, auth.uid())
  group by jp.id
  order by
    (jp.published_at >= now() - interval '7 days') desc,
    count(r.id) desc,
    jp.published_at desc
  limit 1;
$$;

-- ----------------------------------------------------------------------------
-- Supabase Storage Buckets & RLS
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('nook-media', 'nook-media', false)
on conflict (id) do nothing;

-- Avatars bucket: public read, users upload/update/delete only inside their own <uid>/ folder
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_user_write" on storage.objects;
create policy "avatars_user_write"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_user_update" on storage.objects;
create policy "avatars_user_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_user_delete" on storage.objects;
create policy "avatars_user_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Nook media bucket (path format: <nook_id>/<user_id>/<filename>)
drop policy if exists "nook_media_select_visible" on storage.objects;
create policy "nook_media_select_visible"
  on storage.objects for select
  using (
    bucket_id = 'nook-media'
    and (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    and public.can_view_nook(((storage.foldername(name))[1])::uuid, auth.uid())
  );

drop policy if exists "nook_media_insert_member" on storage.objects;
create policy "nook_media_insert_member"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'nook-media'
    and (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    and (storage.foldername(name))[2] = auth.uid()::text
    and public.has_nook_role(
      ((storage.foldername(name))[1])::uuid,
      array['owner', 'editor', 'contributor']::public.nook_role[],
      auth.uid()
    )
  );

drop policy if exists "nook_media_delete_own" on storage.objects;
create policy "nook_media_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'nook-media'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
