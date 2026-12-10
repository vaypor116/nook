"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Flag, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type TargetType = "post" | "contribution" | "nook" | "profile" | "checkin";

interface ReportButtonProps {
  targetType: TargetType;
  targetId: string;
  nookId?: string | null;
  iconOnly?: boolean;
  label?: string;
}

const REASONS = [
  { value: "spam", label: "Spam or scam" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "hate", label: "Hate or discrimination" },
  { value: "sexual", label: "Sexual or nude content" },
  { value: "violence", label: "Violence or threats" },
  { value: "self_harm", label: "Self-harm" },
  { value: "impersonation", label: "Pretending to be someone else" },
  { value: "other", label: "Something else" },
] as const;

export function ReportButton({
  targetType,
  targetId,
  nookId = null,
  iconOnly = false,
  label = "Report",
}: ReportButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("spam");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    setOpen(false);
    setDone(false);
    setError(null);
    setDetails("");
  }

  async function submit() {
    setBusy(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setBusy(false);
      setError("Please sign in to send a report.");
      return;
    }

    const { error: insertError } = await supabase.from("reports").insert({
      reporter_id: user.id,
      target_type: targetType,
      target_id: targetId,
      nook_id: nookId,
      reason,
      details: details.trim() || null,
    });

    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setDone(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${label} this ${targetType}`}
        className={
          iconOnly
            ? "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted hover:text-danger"
            : "inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-danger"
        }
      >
        <Flag className={iconOnly ? "h-3.5 w-3.5" : "h-3 w-3"} />
        {!iconOnly && label}
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 sm:items-center"
            onClick={close}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Report"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg space-y-4 rounded-t-3xl bg-surface p-5 shadow-xl sm:rounded-3xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">
                  {done ? "Thanks for telling us" : "Report this"}
                </h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {done ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Your report was sent privately and a person will look at
                    it. You can also block someone from the Members tab so you
                    stop seeing their content.
                  </p>
                  <button
                    type="button"
                    onClick={close}
                    className="w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-accent-ink"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <fieldset className="space-y-1.5">
                    <legend className="sr-only">Reason</legend>
                    {REASONS.map((r) => (
                      <label
                        key={r.value}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2.5 text-sm ${
                          reason === r.value
                            ? "border-accent bg-accent-soft text-ink"
                            : "border-border text-ink-muted"
                        }`}
                      >
                        <input
                          type="radio"
                          name="report-reason"
                          value={r.value}
                          checked={reason === r.value}
                          onChange={() => setReason(r.value)}
                          className="accent-current"
                        />
                        {r.label}
                      </label>
                    ))}
                  </fieldset>

                  <textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value.slice(0, 500))}
                    rows={2}
                    placeholder="Anything else we should know? (optional)"
                    className="w-full resize-none rounded-2xl border border-border bg-bg px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />

                  <p className="text-[11px] leading-relaxed text-ink-muted">
                    If someone is in immediate danger, contact your local
                    emergency services first.
                  </p>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-danger">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={submit}
                    disabled={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-accent-ink disabled:opacity-60"
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Send report
                  </button>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
