import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { NOOK_MEDIA_BUCKET } from "@/lib/media/storage";
import { getBlockedIds } from "@/lib/safety/blocks";
import { weekStartISO } from "@/lib/week";
import type { ContributionType, ReactionType } from "@/types/database";
import type {
  AuthorLite,
  ContributionView,
  LaneItem,
  PostView,
} from "@/types/posts";

const AUTHOR_FIELDS = "id, username, display_name, avatar_url";
const LIT_WINDOW_MS = 48 * 60 * 60 * 1000;

/* -------------------------------------------------------------------------- */
/* Media helpers                                                              */
/* -------------------------------------------------------------------------- */

async function signPaths(
  supabase: SupabaseClient,
  paths: string[]
): Promise<Map<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  const result = new Map<string, string>();
  if (unique.length === 0) return result;

  const { data } = await supabase.storage
    .from(NOOK_MEDIA_BUCKET)
    .createSignedUrls(unique, 3600);

  for (const row of data ?? []) {
    if (row.path && row.signedUrl) result.set(row.path, row.signedUrl);
  }
  return result;
}

type RawContribution = {
  id: string;
  nook_id: string;
  author_id: string;
  type: ContributionType;
  media_url: string | null;
  text_content: string | null;
  duration_sec: number | null;
  created_at: string;
  author: AuthorLite | AuthorLite[] | null;
};

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function toContributionView(
  raw: RawContribution,
  signed: Map<string, string>
): ContributionView | null {
  const author = one(raw.author);
  if (!author) return null;
  return {
    id: raw.id,
    nook_id: raw.nook_id,
    author_id: raw.author_id,
    type: raw.type,
    text_content: raw.text_content,
    duration_sec: raw.duration_sec,
    created_at: raw.created_at,
    mediaUrl: raw.media_url ? (signed.get(raw.media_url) ?? null) : null,
    mediaPath: raw.media_url,
    author,
  };
}

/* -------------------------------------------------------------------------- */
/* Drop Zone                                                                  */
/* -------------------------------------------------------------------------- */

export async function getNookContributions(
  nookId: string,
  limit = 60,
  blocked: ReadonlySet<string> = new Set()
): Promise<ContributionView[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contributions")
    .select(
      `id, nook_id, author_id, type, media_url, text_content, duration_sec, created_at,
       author:profiles (${AUTHOR_FIELDS})`
    )
    .eq("nook_id", nookId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];

  const rows = data as unknown as RawContribution[];
  const signed = await signPaths(
    supabase,
    rows.map((r) => r.media_url).filter((p): p is string => !!p)
  );

  return rows.flatMap((r) => {
    if (blocked.has(r.author_id)) return [];
    const view = toContributionView(r, signed);
    return view ? [view] : [];
  });
}

/* -------------------------------------------------------------------------- */
/* Joint Posts                                                                */
/* -------------------------------------------------------------------------- */

type RawPost = {
  id: string;
  nook_id: string;
  published_by: string | null;
  title: string | null;
  caption: string | null;
  layout_type: PostView["layout_type"];
  published_at: string;
  nook:
    | { id: string; name: string; emoji: string; is_public: boolean }
    | { id: string; name: string; emoji: string; is_public: boolean }[]
    | null;
};

type RawItem = {
  post_id: string;
  position: number;
  contribution: RawContribution | RawContribution[] | null;
};

const POST_SELECT = `id, nook_id, published_by, title, caption, layout_type, published_at,
  nook:nooks (id, name, emoji, is_public)`;

async function hydratePosts(
  supabase: SupabaseClient,
  rawPosts: RawPost[]
): Promise<PostView[]> {
  if (rawPosts.length === 0) return [];
  const postIds = rawPosts.map((p) => p.id);

  const [{ data: itemRows }, { data: summaries }] = await Promise.all([
    supabase
      .from("joint_post_items")
      .select(
        `post_id, position,
         contribution:contributions (id, nook_id, author_id, type, media_url, text_content, duration_sec, created_at,
           author:profiles (${AUTHOR_FIELDS}))`
      )
      .in("post_id", postIds)
      .order("position", { ascending: true }),
    supabase.rpc("get_post_reaction_summaries", { p_post_ids: postIds }),
  ]);

  const items = (itemRows ?? []) as unknown as RawItem[];
  const signed = await signPaths(
    supabase,
    items
      .map((i) => one(i.contribution)?.media_url)
      .filter((p): p is string => !!p)
  );

  const itemsByPost = new Map<string, ContributionView[]>();
  for (const item of items) {
    const raw = one(item.contribution);
    if (!raw) continue;
    const view = toContributionView(raw, signed);
    if (!view) continue;
    const list = itemsByPost.get(item.post_id) ?? [];
    list.push(view);
    itemsByPost.set(item.post_id, list);
  }

  const summaryByPost = new Map<
    string,
    { total: number; mine: boolean; type: ReactionType | null }
  >();
  for (const s of (summaries ?? []) as {
    post_id: string;
    total_count: number | string;
    viewer_has_reacted: boolean | null;
    viewer_reaction_type: ReactionType | null;
  }[]) {
    summaryByPost.set(s.post_id, {
      total: Number(s.total_count),
      mine: !!s.viewer_has_reacted,
      type: s.viewer_reaction_type,
    });
  }

  return rawPosts.flatMap((p) => {
    const nook = one(p.nook);
    if (!nook) return [];
    const postItems = itemsByPost.get(p.id) ?? [];

    const seen = new Set<string>();
    const credits: AuthorLite[] = [];
    for (const item of postItems) {
      if (!seen.has(item.author.id)) {
        seen.add(item.author.id);
        credits.push(item.author);
      }
    }

    const summary = summaryByPost.get(p.id);
    return [
      {
        id: p.id,
        nook_id: p.nook_id,
        title: p.title,
        caption: p.caption,
        layout_type: p.layout_type,
        published_at: p.published_at,
        nook,
        items: postItems,
        credits,
        lanternCount: summary?.total ?? 0,
        viewerHasLit: summary?.mine ?? false,
        viewerReaction: summary?.type ?? null,
      },
    ];
  });
}

export async function getNookPosts(
  nookId: string,
  limit = 20,
  blocked: ReadonlySet<string> = new Set()
): Promise<PostView[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("joint_posts")
    .select(POST_SELECT)
    .eq("nook_id", nookId)
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  const visible = (data as unknown as RawPost[]).filter(
    (p) => !p.published_by || !blocked.has(p.published_by)
  );
  return hydratePosts(supabase, visible);
}

export async function getPostById(postId: string): Promise<PostView | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("joint_posts")
    .select(POST_SELECT)
    .eq("id", postId)
    .maybeSingle();

  if (error || !data) return null;
  const [post] = await hydratePosts(supabase, [data as unknown as RawPost]);
  return post ?? null;
}

/* -------------------------------------------------------------------------- */
/* The Lane (Pulse)                                                           */
/* -------------------------------------------------------------------------- */

export interface PulseData {
  lane: LaneItem[];
  posts: PostView[];
  hasNooks: boolean;
  /** Nooks where the viewer hasn't set this week's focus yet. */
  pendingFocus: LaneItem[];
}

export async function getPulseData(
  userId: string,
  feedLimit = 20
): Promise<PulseData> {
  const supabase = await createClient();

  const [{ data: memberRows }, { data: followRows }, blocked] =
    await Promise.all([
      supabase
        .from("nook_members")
        .select("nook_id, role")
        .eq("user_id", userId)
        .eq("status", "active"),
      supabase.from("follows").select("nook_id").eq("user_id", userId),
      getBlockedIds(userId),
    ]);

  const nookIds = [
    ...new Set([
      ...(memberRows ?? []).map((r) => r.nook_id as string),
      ...(followRows ?? []).map((r) => r.nook_id as string),
    ]),
  ];

  if (nookIds.length === 0) {
    return { lane: [], posts: [], hasNooks: false, pendingFocus: [] };
  }

  const [{ data: nookRows }, { data: postRows }, { data: latestRows }] =
    await Promise.all([
      supabase.from("nooks").select("id, name, emoji").in("id", nookIds),
      supabase
        .from("joint_posts")
        .select(POST_SELECT)
        .in("nook_id", nookIds)
        .order("published_at", { ascending: false })
        .limit(feedLimit),
      supabase
        .from("joint_posts")
        .select("nook_id, published_at")
        .in("nook_id", nookIds)
        .gte("published_at", new Date(Date.now() - LIT_WINDOW_MS).toISOString()),
    ]);

  const litNooks = new Set((latestRows ?? []).map((r) => r.nook_id as string));

  const lane: LaneItem[] = (nookRows ?? [])
    .map((n) => ({
      id: n.id as string,
      name: n.name as string,
      emoji: n.emoji as string,
      lit: litNooks.has(n.id as string),
    }))
    .sort((a, b) => Number(b.lit) - Number(a.lit));

  const visiblePosts = ((postRows ?? []) as unknown as RawPost[]).filter(
    (p) => !p.published_by || !blocked.has(p.published_by)
  );
  const posts = await hydratePosts(supabase, visiblePosts);

  // Nooks where the viewer can post but hasn't set this week's focus.
  const postingNookIds = (memberRows ?? [])
    .filter((r) => r.role !== "viewer")
    .map((r) => r.nook_id as string);

  let pendingFocus: LaneItem[] = [];
  if (postingNookIds.length > 0) {
    const { data: doneRows } = await supabase
      .from("checkins")
      .select("nook_id")
      .eq("author_id", userId)
      .eq("kind", "focus")
      .eq("week_start", weekStartISO())
      .in("nook_id", postingNookIds);
    const done = new Set((doneRows ?? []).map((r) => r.nook_id as string));
    pendingFocus = lane
      .filter((n) => postingNookIds.includes(n.id) && !done.has(n.id))
      .slice(0, 3);
  }

  return { lane, posts, hasNooks: true, pendingFocus };
}

/* -------------------------------------------------------------------------- */
/* Weekly Nook Moment                                                         */
/* -------------------------------------------------------------------------- */

export async function getWeeklyMoment(nookId: string): Promise<{
  post: PostView;
  reactionCount: number;
} | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_weekly_nook_moment", {
    p_nook_id: nookId,
  });

  if (error || !Array.isArray(data) || data.length === 0) return null;

  const row = data[0] as { post_id: string; reaction_count: number | string };
  const post = await getPostById(row.post_id);
  if (!post) return null;

  return { post, reactionCount: Number(row.reaction_count) };
}
