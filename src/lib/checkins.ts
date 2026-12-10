import "server-only";
import { createClient } from "@/lib/supabase/server";
import { shiftWeek, weekStartISO } from "@/lib/week";
import type { AuthorLite } from "@/types/posts";

export type CheckinKind = "focus" | "finish";

export interface CheckinView {
  id: string;
  author_id: string;
  kind: CheckinKind;
  body: string;
  created_at: string;
  author: AuthorLite;
}

type RawCheckin = Omit<CheckinView, "author"> & {
  author: AuthorLite | AuthorLite[] | null;
};

export async function getCheckinsForWeek(
  nookId: string,
  weekStart: string,
  blocked: ReadonlySet<string> = new Set()
): Promise<CheckinView[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("checkins")
    .select(
      `id, author_id, kind, body, created_at,
       author:profiles (id, username, display_name, avatar_url)`
    )
    .eq("nook_id", nookId)
    .eq("week_start", weekStart)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return (data as unknown as RawCheckin[]).flatMap((row) => {
    const author = Array.isArray(row.author) ? row.author[0] : row.author;
    if (!author || blocked.has(row.author_id)) return [];
    return [{ ...row, author }];
  });
}

/** Consecutive weeks (ending this week or last week) with at least one check-in. */
export async function getCheckinStreak(
  nookId: string,
  userId: string
): Promise<number> {
  const supabase = await createClient();
  const thisWeek = weekStartISO();
  const since = shiftWeek(thisWeek, -26);

  const { data } = await supabase
    .from("checkins")
    .select("week_start")
    .eq("nook_id", nookId)
    .eq("author_id", userId)
    .gte("week_start", since);

  const weeks = new Set((data ?? []).map((r) => r.week_start as string));

  // The current week doesn't break a streak until it has ended.
  let cursor = weeks.has(thisWeek) ? thisWeek : shiftWeek(thisWeek, -1);
  let streak = 0;
  while (weeks.has(cursor)) {
    streak += 1;
    cursor = shiftWeek(cursor, -1);
  }
  return streak;
}
