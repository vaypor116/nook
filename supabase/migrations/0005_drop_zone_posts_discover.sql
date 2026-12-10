-- ============================================================================
-- Nook — 0005_drop_zone_posts_discover.sql
-- 1. Tighten the Drop Zone: only members can see raw contributions. Everyone
--    who can see a Joint Post can still see the contributions inside it.
-- 2. publish_joint_post(): atomic, RLS-respecting publish of a Joint Post.
-- 3. get_nook_member_counts(): member counts for Discover cards.
-- Safe to run more than once.
-- ============================================================================

-- 1. Drop Zone privacy ------------------------------------------------------
drop policy if exists "contributions_select_visible" on public.contributions;
create policy "contributions_select_visible"
  on public.contributions for select
  using (
    public.is_nook_member(nook_id, auth.uid())
    or exists (
      select 1
      from public.joint_post_items i
      where i.contribution_id = contributions.id
        and public.can_view_joint_post(i.post_id, auth.uid())
    )
  );

-- 2. Atomic publish (SECURITY INVOKER: every insert is checked by RLS) -------
create or replace function public.publish_joint_post(
  p_nook_id uuid,
  p_title text,
  p_caption text,
  p_layout public.joint_post_layout,
  p_contribution_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_post_id uuid;
  v_count integer := coalesce(array_length(p_contribution_ids, 1), 0);
  v_id uuid;
  v_pos integer := 0;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if v_count < 1 or v_count > 12 then
    raise exception 'Pick between 1 and 12 contributions';
  end if;

  insert into public.joint_posts (nook_id, published_by, title, caption, layout_type)
  values (
    p_nook_id,
    auth.uid(),
    nullif(trim(p_title), ''),
    nullif(trim(p_caption), ''),
    p_layout
  )
  returning id into v_post_id;

  foreach v_id in array p_contribution_ids loop
    insert into public.joint_post_items (post_id, contribution_id, position)
    values (v_post_id, v_id, v_pos);
    v_pos := v_pos + 1;
  end loop;

  return v_post_id;
end;
$$;

revoke all on function public.publish_joint_post(uuid, text, text, public.joint_post_layout, uuid[]) from public;
grant execute on function public.publish_joint_post(uuid, text, text, public.joint_post_layout, uuid[]) to authenticated;

-- 3. Member counts for Discover ---------------------------------------------
create or replace function public.get_nook_member_counts(p_nook_ids uuid[])
returns table (nook_id uuid, member_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select nm.nook_id, count(*)::bigint as member_count
  from public.nook_members nm
  where nm.nook_id = any(p_nook_ids)
    and nm.status = 'active'
    and public.can_view_nook(nm.nook_id, auth.uid())
  group by nm.nook_id;
$$;

grant execute on function public.get_nook_member_counts(uuid[]) to anon, authenticated;
