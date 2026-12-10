"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function DeletePostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { data, error: deleteError } = await supabase
      .from("joint_posts")
      .delete()
      .eq("id", postId)
      .select("id");

    if (deleteError || !data || data.length === 0) {
      setBusy(false);
      setError(deleteError?.message ?? "You can't remove this post.");
      return;
    }
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label="Remove post"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:text-danger"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={busy}
        className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold text-ink"
      >
        Keep
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="inline-flex items-center gap-1 rounded-full bg-danger px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-60"
      >
        {busy && <Loader2 className="h-3 w-3 animate-spin" />}
        Remove
      </button>
      {error && <span className="text-[10px] text-danger">{error}</span>}
    </div>
  );
}
