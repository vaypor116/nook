import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Invite, InvitePreview } from "@/types/database";

/** Public-safe preview used by /invite/[code], works before signing in. */
export async function getInvitePreview(
  code: string
): Promise<InvitePreview | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_invite_preview", {
    p_code: code,
  });

  if (error || !Array.isArray(data) || data.length === 0) return null;

  const row = data[0] as InvitePreview;
  return { ...row, member_count: Number(row.member_count) };
}

/** Invites for a Nook. RLS only returns rows to owners and editors. */
export async function getNookInvites(nookId: string): Promise<Invite[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invites")
    .select("*")
    .eq("nook_id", nookId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Invite[];
}
