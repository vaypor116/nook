import "server-only";
import { createClient } from "@/lib/supabase/server";
import { resolveNookMediaUrl } from "@/lib/media/storage";
import type { Nook, NookRole, Profile } from "@/types/database";

export interface MyNookItem {
  nook: Nook;
  signedCoverUrl: string | null;
  role: NookRole;
  memberCount: number;
}

export interface NookMemberWithProfile {
  id: string;
  user_id: string;
  role: NookRole;
  status: "active" | "pending";
  joined_at: string;
  profile: Pick<Profile, "id" | "username" | "display_name" | "avatar_url">;
}

export interface NookDetailData {
  nook: Nook;
  signedCoverUrl: string | null;
  viewerRole: NookRole | null;
  isMember: boolean;
  members: NookMemberWithProfile[];
}

export async function getMyNooks(userId: string): Promise<MyNookItem[]> {
  const supabase = await createClient();

  const { data: memberships, error } = await supabase
    .from("nook_members")
    .select(
      `
      role,
      status,
      nook:nooks (*)
    `
    )
    .eq("user_id", userId)
    .eq("status", "active")
    .order("joined_at", { ascending: false });

  if (error || !memberships) {
    throw new Error(error?.message ?? "Could not load your Nooks.");
  }

  type MembershipRow = {
    role: NookRole;
    status: "active" | "pending";
    nook: Nook | Nook[] | null;
  };

  const validRows = (memberships as unknown as MembershipRow[]).flatMap(
    (row) => {
      const nook = Array.isArray(row.nook) ? row.nook[0] : row.nook;
      return nook ? [{ role: row.role, nook }] : [];
    }
  );

  if (validRows.length === 0) return [];

  const nookIds = validRows.map((row) => row.nook.id);

  const { data: memberRows } = await supabase
    .from("nook_members")
    .select("nook_id")
    .in("nook_id", nookIds)
    .eq("status", "active");

  const counts = new Map<string, number>();
  for (const m of memberRows ?? []) {
    counts.set(m.nook_id, (counts.get(m.nook_id) ?? 0) + 1);
  }

  const resolved = await Promise.all(
    validRows.map(async (row) => ({
      nook: row.nook,
      signedCoverUrl: await resolveNookMediaUrl(supabase, row.nook.cover_url),
      role: row.role,
      memberCount: counts.get(row.nook.id) ?? 1,
    }))
  );

  return resolved;
}

export async function getNookDetail(
  nookId: string,
  viewerId: string | null
): Promise<NookDetailData | null> {
  const supabase = await createClient();

  // RLS automatically hides private Nooks from non-members (returns null)
  const { data: nook, error } = await supabase
    .from("nooks")
    .select("*")
    .eq("id", nookId)
    .maybeSingle();

  if (error) {
    // Invalid UUID syntax or DB error -> treat invalid UUID as not accessible/found
    if (error.code === "22P02") return null;
    throw new Error(error.message);
  }

  if (!nook) {
    return null;
  }

  const [{ data: memberRows }, signedCoverUrl] = await Promise.all([
    supabase
      .from("nook_members")
      .select(
        `
        id,
        user_id,
        role,
        status,
        joined_at,
        profile:profiles (id, username, display_name, avatar_url)
      `
      )
      .eq("nook_id", nook.id)
      .eq("status", "active")
      .order("joined_at", { ascending: true }),
    resolveNookMediaUrl(supabase, nook.cover_url),
  ]);

  const roleOrder: Record<NookRole, number> = {
    owner: 0,
    editor: 1,
    contributor: 2,
    viewer: 3,
  };

  const members: NookMemberWithProfile[] = (memberRows ?? [])
    .filter((row) => row.profile && !Array.isArray(row.profile))
    .map((row) => ({
      id: row.id as string,
      user_id: row.user_id as string,
      role: row.role as NookRole,
      status: row.status as "active" | "pending",
      joined_at: row.joined_at as string,
      profile: row.profile as unknown as Pick<
        Profile,
        "id" | "username" | "display_name" | "avatar_url"
      >,
    }))
    .sort((a, b) => roleOrder[a.role] - roleOrder[b.role]);

  const viewerMembership = viewerId
    ? members.find((m) => m.user_id === viewerId)
    : undefined;

  return {
    nook: nook as Nook,
    signedCoverUrl,
    viewerRole: viewerMembership?.role ?? null,
    isMember: Boolean(viewerMembership),
    members,
  };
}
