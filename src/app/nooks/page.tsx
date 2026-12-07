import Link from "next/link";
import { LayoutGrid, Plus } from "lucide-react";

export default function MyNooksPage() {
  return (
    <div className="space-y-5 nook-fade-up">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Your hangouts
          </p>
          <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
            My Nooks
          </h1>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          New Nook
        </Link>
      </div>

      <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <LayoutGrid className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-ink">
          Your circles live here
        </h2>
        <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
          Once Supabase Auth and Nooks are wired up in Stages 2–4, this tab
          will list every Nook you belong to, pending requests, and followed
          Nooks.
        </p>
      </div>
    </div>
  );
}
