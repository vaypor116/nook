"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { NOOK_MEDIA_BUCKET } from "@/lib/media/storage";

interface Props {
  contributionId: string;
  mediaPath: string | null;
}

export function DeleteContributionButton({ contributionId, mediaPath }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setBusy(true);
    setError(null);
    const supabase = createClient();

    const { data, error: deleteError } = await supabase
      .from("contributions")
      .delete()
      .eq("id", contributionId)
      .select("id");

    if (deleteError || !data || data.length === 0) {
      setBusy(false);
      setError(deleteError?.message ?? "You can only remove your own drops.");
      return;
    }

    if (mediaPath) {
      await supabase.storage.from(NOOK_MEDIA_BUCKET).remove([mediaPath]);
    }
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label="Remove this drop"
        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-muted hover:text-danger"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <p className="text-[10px] text-ink-muted">
        Also removes it from any post.
      </p>
      <div className="flex gap-1.5">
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
      </div>
      {error && <p className="text-[10px] text-danger">{error}</p>}
    </div>
  );
}
