import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutGrid, Plus } from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { getMyNooks } from "@/lib/nooks/queries";
import { NookCard } from "@/components/nooks/NookCard";
import { Skeleton } from "@/components/ui/Skeleton";

async function MyNooksContent() {
  const auth = await getCurrentUserAndProfile();

  if (!auth) {
    redirect("/auth?next=/nooks");
  }
  if (!auth.profile) {
    redirect("/onboarding");
  }

  const nooks = await getMyNooks(auth.userId);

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

      {nooks.length === 0 ? (
        <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <LayoutGrid className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-ink">
            Create your first Nook
          </h2>
          <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
            A Nook is a small space for your people. Start one for your crew,
            your family, or your club.
          </p>
          <Link
            href="/create"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Create a Nook
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {nooks.map((item) => (
            <NookCard key={item.nook.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyNooksPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-56 w-full rounded-3xl" />
          <Skeleton className="h-56 w-full rounded-3xl" />
        </div>
      }
    >
      <MyNooksContent />
    </Suspense>
  );
}
