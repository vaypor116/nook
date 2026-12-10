"use client";

import { useState } from "react";
import { Check, Copy, Link2, Loader2, MessageCircle, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Invite } from "@/types/database";

interface InvitePanelProps {
  nookId: string;
  nookName: string;
  userId: string;
  initialInvites: Invite[];
}

const ROLE_OPTIONS = [
  { value: "contributor", label: "Contributor" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
] as const;

const EXPIRY_OPTIONS = [
  { value: "1", label: "1 day" },
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "never", label: "Never" },
] as const;

const selectClass =
  "w-full rounded-2xl border border-border bg-bg px-3 py-2.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent/40";

function buildLink(code: string) {
  return `${window.location.origin}/invite/${code}`;
}

export function InvitePanel({
  nookId,
  nookName,
  userId,
  initialInvites,
}: InvitePanelProps) {
  const [invites, setInvites] = useState<Invite[]>(initialInvites);
  const [role, setRole] = useState<string>("contributor");
  const [expiry, setExpiry] = useState<string>("7");
  const [maxUses, setMaxUses] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loadedAt] = useState(() => Date.now());

  async function handleCreate() {
    setError(null);

    const parsedMax = maxUses.trim() === "" ? null : Number(maxUses);
    if (parsedMax !== null && (!Number.isInteger(parsedMax) || parsedMax < 1)) {
      setError("Max uses must be a whole number of 1 or more.");
      return;
    }

    setCreating(true);
    const supabase = createClient();

    const expiresAt =
      expiry === "never"
        ? null
        : new Date(Date.now() + Number(expiry) * 86_400_000).toISOString();

    const { data, error: insertError } = await supabase
      .from("invites")
      .insert({
        nook_id: nookId,
        role,
        created_by: userId,
        max_uses: parsedMax,
        expires_at: expiresAt,
      })
      .select("*")
      .single();

    setCreating(false);

    if (insertError || !data) {
      setError(insertError?.message ?? "Could not create the invite link.");
      return;
    }
    setInvites((current) => [data as Invite, ...current]);
  }

  async function handleRevoke(inviteId: string) {
    setError(null);
    const supabase = createClient();
    const { data, error: deleteError } = await supabase
      .from("invites")
      .delete()
      .eq("id", inviteId)
      .select("id");

    if (deleteError || !data || data.length === 0) {
      setError(deleteError?.message ?? "Could not revoke that link.");
      return;
    }
    setInvites((current) => current.filter((i) => i.id !== inviteId));
  }

  async function handleCopy(invite: Invite) {
    try {
      await navigator.clipboard.writeText(buildLink(invite.code));
      setCopiedId(invite.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError("Copy failed. Long-press the link to copy it manually.");
    }
  }

  function handleWhatsApp(invite: Invite) {
    const text = `Join my Nook "${nookName}" 🏡 ${buildLink(invite.code)}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section className="space-y-4 rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Link2 className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-ink">Invite people</h2>
          <p className="text-[11px] text-ink-muted">
            Share a link. Anyone with it can join.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label
            htmlFor="invite-role"
            className="mb-1 block text-[11px] font-semibold text-ink-muted"
          >
            Joins as
          </label>
          <select
            id="invite-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={selectClass}
          >
            {ROLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="invite-expiry"
            className="mb-1 block text-[11px] font-semibold text-ink-muted"
          >
            Expires
          </label>
          <select
            id="invite-expiry"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            className={selectClass}
          >
            {EXPIRY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="invite-max"
            className="mb-1 block text-[11px] font-semibold text-ink-muted"
          >
            Max uses
          </label>
          <input
            id="invite-max"
            inputMode="numeric"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value.replace(/\D/g, ""))}
            placeholder="∞"
            className={selectClass}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleCreate}
        disabled={creating}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-3 text-xs font-semibold text-accent-ink transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {creating && <Loader2 className="h-4 w-4 animate-spin" />}
        {creating ? "Creating…" : "Create invite link"}
      </button>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}

      {invites.length > 0 && (
        <ul className="space-y-2">
          {invites.map((invite) => {
            const spent =
              invite.max_uses !== null && invite.uses_count >= invite.max_uses;
            const expired =
              invite.expires_at !== null &&
              new Date(invite.expires_at).getTime() <= loadedAt;
            const inactive = spent || expired;

            return (
              <li
                key={invite.id}
                className="rounded-2xl border border-border bg-bg p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`truncate font-mono text-xs ${
                      inactive ? "text-ink-muted line-through" : "text-ink"
                    }`}
                  >
                    /invite/{invite.code}
                  </p>
                  <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold capitalize text-accent">
                    {invite.role}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-ink-muted">
                  {invite.uses_count}
                  {invite.max_uses !== null ? ` / ${invite.max_uses}` : ""}{" "}
                  joined ·{" "}
                  {invite.expires_at
                    ? `${expired ? "expired" : "expires"} ${invite.expires_at.slice(0, 10)}`
                    : "no expiry"}
                  {spent ? " · full" : ""}
                </p>

                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(invite)}
                    disabled={inactive}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-[11px] font-semibold text-ink disabled:opacity-40"
                  >
                    {copiedId === invite.id ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedId === invite.id ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWhatsApp(invite)}
                    disabled={inactive}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-[11px] font-semibold text-ink disabled:opacity-40"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevoke(invite.id)}
                    aria-label="Revoke invite link"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
