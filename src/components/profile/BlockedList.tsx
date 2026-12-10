"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/nooks/Avatar";

interface BlockedPerson {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
}

export function BlockedList({ people }: { people: BlockedPerson[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function unblock(id: string) {
    setBusyId(id);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusyId(null);
      return;
    }
    const { error: deleteError } = await supabase
      .from("blocks")
      .delete()
      .eq("blocker_id", user.id)
      .eq("blocked_id", id);
    setBusyId(null);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    router.refresh();
  }

  if (people.length === 0) return null;

  return (
    <section className="space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div>
        <h2 className="text-sm font-semibold text-ink">Blocked people</h2>
        <p className="text-[11px] text-ink-muted">
          You won&apos;t see their drops, posts or check-ins.
        </p>
      </div>
      <ul className="divide-y divide-border/70">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2.5">
            <Avatar name={p.display_name} url={p.avatar_url} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {p.display_name}
              </p>
              <p className="truncate text-xs text-ink-muted">@{p.username}</p>
            </div>
            <button
              type="button"
              onClick={() => unblock(p.id)}
              disabled={busyId === p.id}
              className="rounded-full border border-border px-3 py-1.5 text-[11px] font-semibold text-ink disabled:opacity-60"
            >
              Unblock
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="text-xs text-danger">{error}</p>}
    </section>
  );
}
