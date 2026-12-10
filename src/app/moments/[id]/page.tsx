import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Flame, Moon } from "lucide-react";
import { getWeeklyMoment } from "@/lib/posts/queries";
import { PostMedia } from "@/components/posts/PostMedia";
import { NookLogo } from "@/components/ui/NookLogo";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Nook Moment",
  description: "A moment from a Nook: small groups, posting together.",
};

async function MomentContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const moment = await getWeeklyMoment(id);

  if (!moment) {
    return (
      <div className="mx-auto max-w-sm py-12 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Moon className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-xl font-bold text-ink">
          No moment to show
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
          This Nook hasn&apos;t published anything public yet, or it&apos;s
          private.
        </p>
        <Link
          href="/discover"
          className="mt-4 inline-block text-xs font-semibold text-accent"
        >
          Discover Nooks
        </Link>
      </div>
    );
  }

  const { post, reactionCount } = moment;

  return (
    <div className="mx-auto max-w-sm space-y-5 py-4 nook-fade-up">
      <div className="flex justify-center">
        <NookLogo />
      </div>

      <p className="text-center text-xs font-medium uppercase tracking-wider text-accent">
        This week at
      </p>

      <div className="space-y-1 text-center">
        <span className="text-4xl">{post.nook.emoji}</span>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          {post.nook.name}
        </h1>
      </div>

      <article className="space-y-3 rounded-3xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
        {post.title && (
          <h2 className="font-display text-base font-bold tracking-tight text-ink">
            {post.title}
          </h2>
        )}
        {post.caption && (
          <p className="text-sm leading-relaxed text-ink-muted">{post.caption}</p>
        )}
        <PostMedia layout={post.layout_type} items={post.items} />
        <p className="flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-accent">
          <Flame className="h-4 w-4 fill-current" />
          {reactionCount} {reactionCount === 1 ? "lantern" : "lanterns"}
        </p>
      </article>

      <div className="space-y-2">
        <Link
          href={`/nooks/${post.nook.id}`}
          className="flex w-full items-center justify-center rounded-full bg-brand px-5 py-3.5 text-sm font-semibold text-accent-ink shadow-glow transition-transform active:scale-[0.98]"
        >
          Visit this Nook
        </Link>
        <p className="text-center text-[11px] text-ink-muted">
          Nook is where small groups create and post together.
        </p>
      </div>
    </div>
  );
}

export default function MomentPage(props: PageProps<"/moments/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-sm space-y-4 py-6">
          <Skeleton className="mx-auto h-4 w-32" />
          <Skeleton className="h-72 w-full rounded-3xl" />
        </div>
      }
    >
      <MomentContent params={props.params} />
    </Suspense>
  );
}
