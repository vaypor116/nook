import "server-only";
import { createClient } from "@/lib/supabase/server";
import { resolveNookMediaUrl } from "@/lib/media/storage";
import type { Nook } from "@/types/database";

export interface DiscoverFilters {
  q?: string;
  tag?: string;
  country?: string;
}

export interface DiscoverItem {
  nook: Nook;
  coverUrl: string | null;
  memberCount: number;
  isFollowing: boolean;
  isMember: boolean;
}

/** Strip characters that have meaning inside PostgREST filter strings. */
function clean(value: string | undefined, max = 60): string {
  return (value ?? "").replace(/[,()%*_\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

export async function searchPublicNooks(
  filters: DiscoverFilters,
  viewerId: string | null,
  limit = 24
): Promise<DiscoverItem[]> {
  const supabase = await createClient();

  const q = clean(filters.q);
  const country = clean(filters.country);
  const tag = clean(filters.tag, 30);

  let query = supabase
    .from("nooks")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  if (country) query = query.ilike("country", `%${country}%`);
  if (tag) query = query.contains("interest_tags", [tag]);

  const { data, error } = await query;
  if (error || !data || data.length === 0) return [];

  const nooks = data as Nook[];
  const ids = nooks.map((n) => n.id);

  const [{ data: counts }, followRes, memberRes] = await Promise.all([
    supabase.rpc("get_nook_member_counts", { p_nook_ids: ids }),
    viewerId
      ? supabase.from("follows").select("nook_id").eq("user_id", viewerId).in("nook_id", ids)
      : Promise.resolve({ data: [] as { nook_id: string }[] }),
    viewerId
      ? supabase
          .from("nook_members")
          .select("nook_id")
          .eq("user_id", viewerId)
          .eq("status", "active")
          .in("nook_id", ids)
      : Promise.resolve({ data: [] as { nook_id: string }[] }),
  ]);

  const countMap = new Map<string, number>(
    ((counts ?? []) as { nook_id: string; member_count: number | string }[]).map(
      (c) => [c.nook_id, Number(c.member_count)]
    )
  );
  const following = new Set((followRes.data ?? []).map((r) => r.nook_id));
  const member = new Set((memberRes.data ?? []).map((r) => r.nook_id));

  return Promise.all(
    nooks.map(async (nook) => ({
      nook,
      coverUrl: await resolveNookMediaUrl(supabase, nook.cover_url),
      memberCount: countMap.get(nook.id) ?? 1,
      isFollowing: following.has(nook.id),
      isMember: member.has(nook.id),
    }))
  );
}

export async function isFollowingNook(
  nookId: string,
  userId: string
): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("follows")
    .select("id")
    .eq("nook_id", nookId)
    .eq("user_id", userId)
    .maybeSingle();
  return !!data;
}
