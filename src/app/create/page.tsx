import { Sparkles } from "lucide-react";

export default function CreateNookPage() {
  return (
    <div className="space-y-5 nook-fade-up">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Start a group
        </p>
        <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
          Create a Nook
        </h1>
      </div>

      <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Nook Creation Form (Coming in Stage 4)
            </h2>
            <p className="text-xs text-ink-muted">
              Name, emoji vibe, compressed cover upload, city/country, and
              public/private toggle.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
