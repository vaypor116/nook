"use client";

import { useState } from "react";
import { Flame } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface LanternButtonProps {
  postId: string;
  initialCount: number;
  initialLit: boolean;
  canReact: boolean;
}

/** Nook-level reaction. We only ever show a total, never who lit one. */
export function LanternButton({
  postId,
  initialCount,
  initialLit,
  canReact,
}: LanternButtonProps) {
  const [lit, setLit] = useState(initialLit);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!canReact || busy) return;

    const nextLit = !lit;
    setLit(nextLit);
    setCount((c) => Math.max(0, c + (nextLit ? 1 : -1)));
    setBusy(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let failed = !user;
    if (user) {
      const result = nextLit
        ? await supabase
            .from("reactions")
            .upsert(
              { post_id: postId, user_id: user.id, reaction_type: "warm" },
              { onConflict: "post_id,user_id" }
            )
        : await supabase
            .from("reactions")
            .delete()
            .eq("post_id", postId)
            .eq("user_id", user.id);
      failed = !!result.error;
    }

    if (failed) {
      setLit(!nextLit);
      setCount((c) => Math.max(0, c + (nextLit ? -1 : 1)));
    }
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!canReact}
      aria-pressed={lit}
      aria-label={lit ? "Put out your lantern" : "Light a lantern"}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
        lit
          ? "bg-ember text-white shadow-ember"
          : "border border-border bg-bg text-ink-muted"
      } ${canReact ? "" : "opacity-70"}`}
    >
      <Flame className={`h-4 w-4 ${lit ? "fill-current" : ""}`} />
      {count} {count === 1 ? "lantern" : "lanterns"}
    </button>
  );
}
