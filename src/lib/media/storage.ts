import type { SupabaseClient } from "@supabase/supabase-js";

export const NOOK_MEDIA_BUCKET = "nook-media";

/**
 * Generates a storage path inside the private `nook-media` bucket
 * matching the RLS folder structure: `<nook_id>/<user_id>/<filename>`.
 */
export function buildNookMediaPath(
  nookId: string,
  userId: string,
  filename: string
): string {
  return `${nookId}/${userId}/${filename}`;
}

/**
 * Resolves a stored media reference (either an external http(s) URL or a
 * `nook-media` object path) into a displayable URL using the caller's
 * Supabase client (so Storage RLS is strictly respected).
 */
export async function resolveNookMediaUrl(
  supabase: SupabaseClient,
  pathOrUrl: string | null | undefined,
  expiresInSeconds = 3600
): Promise<string | null> {
  if (!pathOrUrl) return null;
  if (
    pathOrUrl.startsWith("http://") ||
    pathOrUrl.startsWith("https://") ||
    pathOrUrl.startsWith("data:")
  ) {
    return pathOrUrl;
  }

  const { data, error } = await supabase.storage
    .from(NOOK_MEDIA_BUCKET)
    .createSignedUrl(pathOrUrl, expiresInSeconds);

  if (error || !data?.signedUrl) {
    return null;
  }

  return data.signedUrl;
}
