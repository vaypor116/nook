"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface CheckinFormProps {
  nookId: string;
  userId: string;
  weekStart: string;
  kind: "focus" | "finish";
  initialBody: string;
  placeholder: string;
}

export function CheckinForm({
  nookId,
  userId,
  weekStart,
  kind,
  initialBody,
  placeholder,
}: CheckinFormProps) {
  const router = useRouter();
  const [body, setBody] = useState(initialBody);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = body.trim();
  const unchanged = trimmed === initialBody.trim();
  const hasExisting = initialBody.trim().length > 0;

  async function handleSave() {
    setError(null);
    setSaving(true);
    const supabase = createClient();

    let failure: string | null = null;

    if (trimmed.length === 0) {
      if (hasExisting) {
        const { error: deleteError } = await supabase
          .from("checkins")
          .delete()
          .eq("nook_id", nookId)
          .eq("author_id", userId)
          .eq("week_start", weekStart)
          .eq("kind", kind);
        failure = deleteError?.message ?? null;
      }
    } else {
      const { error: upsertError } = await supabase.from("checkins").upsert(
        {
          nook_id: nookId,
          author_id: userId,
          week_start: weekStart,
          kind,
          body: trimmed,
        },
        { onConflict: "nook_id,author_id,week_start,kind" }
      );
      failure = upsertError?.message ?? null;
    }

    setSaving(false);
    if (failure) {
      setError(failure);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value.slice(0, 280))}
        rows={2}
        placeholder={placeholder}
        className="w-full resize-none rounded-2xl border border-border bg-bg px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] text-ink-muted">{body.length}/280</span>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || unchanged}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-accent-ink transition-transform active:scale-95 disabled:opacity-40"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : unchanged && hasExisting ? (
            <Check className="h-3.5 w-3.5" />
          ) : null}
          {unchanged && hasExisting
            ? "Saved"
            : hasExisting
              ? trimmed.length === 0
                ? "Clear"
                : "Update"
              : "Share with your Nook"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
