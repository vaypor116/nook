"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AcceptInviteButton({ code }: { code: string }) {
  const router = useRouter();
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleJoin() {
    setError(null);
    setJoining(true);

    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("accept_invite", {
      p_code: code,
    });

    if (rpcError || !data) {
      setError(rpcError?.message ?? "Could not join this Nook.");
      setJoining(false);
      return;
    }

    router.push(`/nooks/${data}`);
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleJoin}
        disabled={joining}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3.5 text-sm font-semibold text-accent-ink shadow-glow transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {joining && <Loader2 className="h-4 w-4 animate-spin" />}
        {joining ? "Joining…" : "Join this Nook"}
      </button>
      {error && (
        <p role="alert" className="text-center text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
