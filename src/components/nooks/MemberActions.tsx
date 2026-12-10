"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserMinus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface MemberActionsProps {
  memberId: string;
  name: string;
  role: string;
}

const ROLE_OPTIONS = [
  { value: "editor", label: "Editor" },
  { value: "contributor", label: "Contributor" },
  { value: "viewer", label: "Viewer" },
] as const;

export function MemberActions({ memberId, name, role }: MemberActionsProps) {
  const router = useRouter();
  const [currentRole, setCurrentRole] = useState(role);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRoleChange(nextRole: string) {
    const previous = currentRole;
    setCurrentRole(nextRole);
    setError(null);
    setBusy(true);

    const supabase = createClient();
    const { data, error: updateError } = await supabase
      .from("nook_members")
      .update({ role: nextRole })
      .eq("id", memberId)
      .select("id");

    setBusy(false);

    if (updateError || !data || data.length === 0) {
      setCurrentRole(previous);
      setError(updateError?.message ?? "You can't change that role.");
      return;
    }
    router.refresh();
  }

  async function handleRemove() {
    setError(null);
    setBusy(true);

    const supabase = createClient();
    const { data, error: deleteError } = await supabase
      .from("nook_members")
      .delete()
      .eq("id", memberId)
      .select("id");

    if (deleteError || !data || data.length === 0) {
      setBusy(false);
      setConfirmRemove(false);
      setError(deleteError?.message ?? "You can't remove that member.");
      return;
    }
    router.refresh();
  }

  if (confirmRemove) {
    return (
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className="text-[11px] font-medium text-ink-muted">
          Remove {name}?
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setConfirmRemove(false)}
            disabled={busy}
            className="rounded-full border border-border px-3 py-1.5 text-[11px] font-semibold text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleRemove}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-full bg-danger px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3 w-3 animate-spin" />}
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <div className="flex items-center gap-1.5">
        <select
          aria-label={`Role for ${name}`}
          value={currentRole}
          onChange={(e) => handleRoleChange(e.target.value)}
          disabled={busy}
          className="rounded-full border border-border bg-bg px-2.5 py-1.5 text-[11px] font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
        >
          {ROLE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setConfirmRemove(true)}
          aria-label={`Remove ${name}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border text-danger"
        >
          <UserMinus className="h-3.5 w-3.5" />
        </button>
      </div>
      {error && (
        <p role="alert" className="max-w-[10rem] text-right text-[10px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
