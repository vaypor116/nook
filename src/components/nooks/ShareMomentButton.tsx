"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

export function ShareMomentButton({
  nookId,
  nookName,
}: {
  nookId: string;
  nookName: string;
}) {
  const [copied, setCopied] = useState(false);

  const link = () => `${window.location.origin}/moments/${nookId}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  }

  function whatsapp() {
    const text = `This week at ${nookName} on Nook 🏮 ${link()}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-3xl border border-border bg-surface p-3 shadow-[var(--shadow-soft)]">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-ink">This week&apos;s Moment</p>
        <p className="text-[11px] text-ink-muted">
          Share your Nook&apos;s best post with the world.
        </p>
      </div>
      <button
        type="button"
        onClick={whatsapp}
        aria-label="Share on WhatsApp"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand text-accent-ink"
      >
        <MessageCircle className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy link"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg text-ink"
      >
        {copied ? (
          <Check className="h-4 w-4 text-success" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
