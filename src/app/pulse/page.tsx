import { CheckCircle2, Heart, Sparkles } from "lucide-react";

export default function PulsePage() {
  return (
    <div className="space-y-5 nook-fade-up">
      <section className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Today&apos;s circle
          </p>
          <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
            Pulse
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          Finite feed
        </span>
      </section>

      {/* Stage 1 layout & design system preview card */}
      <article className="overflow-hidden rounded-3xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-xl">
              🎞️
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Lagos Film Club
              </h2>
              <p className="text-xs text-ink-muted">
                Golden hour &amp; 35mm · 2h ago
              </p>
            </div>
          </div>
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink-muted">
            Joint Post
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink">
          Four rolls developed from Sunday&apos;s walk around Victoria Island—
          plus two voice notes on why the late afternoon light hits differently.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="col-span-2 flex h-36 items-end rounded-2xl bg-gradient-to-br from-amber-200/70 via-orange-200/50 to-rose-200/60 p-3 dark:from-amber-900/40 dark:via-orange-900/30 dark:to-rose-900/40">
            <span className="rounded-full bg-surface/85 px-2.5 py-1 text-[11px] font-medium text-ink backdrop-blur-sm">
              Photo · 35mm frame
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex flex-1 items-center justify-center rounded-2xl bg-surface-muted p-2 text-center text-[11px] font-medium text-ink-muted">
              🎙️ 0:24 voice note
            </div>
            <div className="flex flex-1 items-center justify-center rounded-2xl bg-accent-soft/70 p-2 text-center text-[11px] font-medium text-accent">
              &ldquo;Warmest walk yet.&rdquo;
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
          <p className="text-xs font-medium text-ink-muted">
            Made by <span className="text-ink">Ada, Tunde +2</span>
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent">
            <Heart className="h-3.5 w-3.5 fill-current" />
            12 people loved this
          </span>
        </div>
      </article>

      {/* Finite feed ending card */}
      <div className="rounded-3xl border border-dashed border-border bg-surface-muted/60 px-5 py-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h2 className="mt-3 font-serif text-lg font-medium text-ink">
          You&apos;re all caught up
        </h2>
        <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
          Stage 1 shell preview. Pulse will show up to 20 recent Joint Posts
          from your Nooks—never an endless scroll.
        </p>
      </div>
    </div>
  );
}
