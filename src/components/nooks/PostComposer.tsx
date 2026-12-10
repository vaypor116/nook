"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PostMedia } from "@/components/posts/PostMedia";
import { ContributionTile } from "@/components/posts/ContributionTile";
import type { JointPostLayout } from "@/types/database";
import type { ContributionView } from "@/types/posts";

interface PostComposerProps {
  nookId: string;
  contributions: ContributionView[];
}

const MAX_ITEMS = 12;

const LAYOUTS: { value: JointPostLayout; label: string; hint: string }[] = [
  { value: "auto_collage", label: "Collage", hint: "A tidy grid" },
  { value: "story_strip", label: "Story strip", hint: "Swipe through" },
  { value: "editorial", label: "Editorial", hint: "One after another" },
];

const inputClass =
  "w-full rounded-2xl border border-border bg-bg px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40";

export function PostComposer({ nookId, contributions }: PostComposerProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [layout, setLayout] = useState<JointPostLayout>("auto_collage");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const byId = new Map(contributions.map((c) => [c.id, c]));
  const picked = selected.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });

  function toggle(id: string) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      if (current.length >= MAX_ITEMS) return current;
      return [...current, id];
    });
  }

  async function handlePublish() {
    setError(null);
    if (selected.length === 0) {
      setError("Pick at least one drop for your post.");
      return;
    }

    setPublishing(true);
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("publish_joint_post", {
      p_nook_id: nookId,
      p_title: title,
      p_caption: caption,
      p_layout: layout,
      p_contribution_ids: selected,
    });

    if (rpcError || !data) {
      setPublishing(false);
      setError(rpcError?.message ?? "Could not publish your post.");
      return;
    }

    router.push(`/nooks/${nookId}?tab=posts`);
    router.refresh();
  }

  if (contributions.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
        <h2 className="text-base font-semibold text-ink">Nothing to post yet</h2>
        <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
          Add photos, clips, voice notes or thoughts to the Drop Zone first,
          then come back to stitch them into a post.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 1. Pick */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-ink">1. Pick your drops</h2>
          <span className="text-[11px] font-medium text-ink-muted">
            {selected.length}/{MAX_ITEMS} · tap in the order you want
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {contributions.map((c) => {
            const order = selected.indexOf(c.id);
            const isSelected = order !== -1;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggle(c.id)}
                aria-pressed={isSelected}
                className={`relative aspect-square overflow-hidden rounded-2xl border-2 transition-all active:scale-95 ${
                  isSelected ? "border-accent" : "border-transparent"
                }`}
              >
                <div className="pointer-events-none h-full w-full">
                  <ContributionTile item={c} />
                </div>
                {isSelected && (
                  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-accent-ink shadow-sm">
                    {order + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Layout */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">2. Choose a layout</h2>
        <div className="grid grid-cols-3 gap-2">
          {LAYOUTS.map((l) => (
            <button
              key={l.value}
              type="button"
              onClick={() => setLayout(l.value)}
              aria-pressed={layout === l.value}
              className={`rounded-2xl border p-3 text-left transition-colors ${
                layout === l.value
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-surface"
              }`}
            >
              <p className="flex items-center gap-1 text-xs font-semibold text-ink">
                {l.label}
                {layout === l.value && <Check className="h-3 w-3 text-accent" />}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">{l.hint}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Words */}
      <section className="space-y-3 rounded-3xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
        <h2 className="text-sm font-semibold text-ink">3. Say something</h2>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={80}
          placeholder="Title (optional)"
          className={inputClass}
        />
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={300}
          rows={3}
          placeholder="A line about this moment (optional)"
          className={`${inputClass} resize-none`}
        />
      </section>

      {/* Preview */}
      {picked.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-ink">Preview</h2>
          <div className="space-y-3 rounded-3xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
            {title && (
              <h3 className="font-display text-base font-bold tracking-tight text-ink">
                {title}
              </h3>
            )}
            {caption && (
              <p className="text-sm leading-relaxed text-ink-muted">{caption}</p>
            )}
            <PostMedia layout={layout} items={picked} />
          </div>
        </section>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handlePublish}
        disabled={publishing || selected.length === 0}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3.5 text-sm font-semibold text-accent-ink shadow-glow transition-transform active:scale-[0.98] disabled:opacity-50"
      >
        {publishing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {publishing ? "Publishing…" : "Publish as the Nook"}
      </button>
    </div>
  );
}
