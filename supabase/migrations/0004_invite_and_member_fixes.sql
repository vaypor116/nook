-- ============================================================================
-- Nook — 0004_invite_and_member_fixes.sql
-- 1. accept_invite never downgrades an existing member, and does not burn an
--    invite use when the person is already a member with an equal/higher role.
-- 2. Members can leave a Nook on their own (owners cannot — they must delete
--    or hand over the Nook).
-- Safe to run more than once.
-- ============================================================================

create or replace function public.nook_role_rank(p_role public.nook_role)
returns integer
language sql
immutable
as $$
  select case p_role
    when 'owner' then 4
    when 'editor' then 3
    when 'contributor' then 2
    else 1
  end;
$$;

create or replace function public.accept_invite(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_invite public.invites%rowtype;
  v_existing public.nook_members%rowtype;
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

  select * into v_existing
  from public.nook_members
  where nook_id = v_invite.nook_id
    and user_id = v_user_id;

  -- Already an active member: never downgrade, only upgrade.
  if found and v_existing.status = 'active' then
    if public.nook_role_rank(v_invite.role) > public.nook_role_rank(v_existing.role) then
      update public.nook_members
      set role = v_invite.role
      where id = v_existing.id;

      update public.invites
      set uses_count = uses_count + 1
      where id = v_invite.id;
    end if;
    return v_invite.nook_id;
  end if;

  -- New member (or a pending join request being approved by the invite).
  insert into public.nook_members (nook_id, user_id, role, status)
  values (v_invite.nook_id, v_user_id, v_invite.role, 'active')
  on conflict (nook_id, user_id) do update
    set status = 'active',
        role = excluded.role;

  update public.invites
  set uses_count = uses_count + 1
  where id = v_invite.id;

  return v_invite.nook_id;
end;
$$;

revoke all on function public.accept_invite(text) from public;
grant execute on function public.accept_invite(text) to authenticated;

-- Members can remove themselves (leave), but owners cannot orphan a Nook.
drop policy if exists "nook_members_delete_self" on public.nook_members;
create policy "nook_members_delete_self"
  on public.nook_members for delete
  to authenticated
  using (user_id = auth.uid() and role <> 'owner');
