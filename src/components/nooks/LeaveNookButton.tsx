"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LeaveNookButton({
  nookId,
  userId,
}: {
  nookId: string;
  userId: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLeave() {
    setError(null);
    setBusy(true);

    const supabase = createClient();
    const { data, error: deleteError } = await supabase
      .from("nook_members")
      .delete()
      .eq("nook_id", nookId)
      .eq("user_id", userId)
      .select("id");

    if (deleteError || !data || data.length === 0) {
      setBusy(false);
      setError(
        deleteError?.message ??
          "Couldn't leave this Nook. Make sure the latest database update has been run."
      );
      return;
    }

    router.push("/nooks");
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-3 text-xs font-semibold text-danger"
      >
        <LogOut className="h-4 w-4" />
        Leave this Nook
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-3xl border border-border bg-surface p-4 text-center">
      <p className="text-xs font-medium text-ink">
        Leave this Nook? You&apos;ll need a new invite to come back.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={busy}
          className="flex-1 rounded-full border border-border px-4 py-2.5 text-xs font-semibold text-ink"
        >
          Stay
        </button>
        <button
          type="button"
          onClick={handleLeave}
          disabled={busy}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-danger px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Leave
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[11px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
