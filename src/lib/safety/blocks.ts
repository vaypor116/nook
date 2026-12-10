import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface BlockedProfile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
}

/** People the viewer has blocked. Their content is hidden from this viewer. */
export async function getBlockedIds(userId: string): Promise<Set<string>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("blocks")
    .select("blocked_id")
    .eq("blocker_id", userId);

  return new Set((data ?? []).map((r) => r.blocked_id as string));
}

export async function getBlockedProfiles(
  userId: string
): Promise<BlockedProfile[]> {
  const ids = [...(await getBlockedIds(userId))];
  if (ids.length === 0) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .in("id", ids);

  return (data ?? []) as BlockedProfile[];
}
