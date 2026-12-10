"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface FollowButtonProps {
  nookId: string;
  userId: string | null;
  initialFollowing: boolean;
}

export function FollowButton({
  nookId,
  userId,
  initialFollowing,
}: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  if (!userId) {
    return (
      <Link
        href="/auth"
        className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-ink"
      >
        <Plus className="h-3.5 w-3.5" />
        Follow
      </Link>
    );
  }

  async function toggle() {
    if (busy || !userId) return;
    const next = !following;
    setFollowing(next);
    setBusy(true);

    const supabase = createClient();
    const result = next
      ? await supabase
          .from("follows")
          .insert({ nook_id: nookId, user_id: userId })
      : await supabase
          .from("follows")
          .delete()
          .eq("nook_id", nookId)
          .eq("user_id", userId);

    // 23505 = already following; treat as success.
    if (result.error && result.error.code !== "23505") setFollowing(!next);
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={following}
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all active:scale-95 ${
        following
          ? "bg-accent-soft text-accent"
          : "bg-brand text-accent-ink"
      }`}
    >
      {following ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Plus className="h-3.5 w-3.5" />
      )}
      {following ? "Following" : "Follow"}
    </button>
  );
}
