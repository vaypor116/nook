"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function BlockButton({
  blockedId,
  name,
}: {
  blockedId: string;
  name: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleBlock() {
    setBusy(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setBusy(false);
      setError("Please sign in again.");
      return;
    }

    const { error: insertError } = await supabase
      .from("blocks")
      .insert({ blocker_id: user.id, blocked_id: blockedId });

    // 23505 = already blocked, which is fine.
    if (insertError && insertError.code !== "23505") {
      setBusy(false);
      setError(insertError.message);
      return;
    }
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-danger"
      >
        <Ban className="h-3 w-3" />
        Block
      </button>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-[11px]">
      <span className="text-ink-muted">Hide {name}&apos;s content?</span>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={busy}
        className="rounded-full border border-border px-2 py-0.5 font-semibold text-ink"
      >
        No
      </button>
      <button
        type="button"
        onClick={handleBlock}
        disabled={busy}
        className="inline-flex items-center gap-1 rounded-full bg-danger px-2 py-0.5 font-semibold text-white disabled:opacity-60"
      >
        {busy && <Loader2 className="h-3 w-3 animate-spin" />}
        Block
      </button>
      {error && <span className="text-danger">{error}</span>}
    </span>
  );
}
