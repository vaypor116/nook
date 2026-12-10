import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Compass, Flame, Moon, Plus } from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { getPulseData } from "@/lib/posts/queries";
import { Lane } from "@/components/feed/Lane";
import { PostCard } from "@/components/posts/PostCard";
import { PostCardSkeleton, Skeleton } from "@/components/ui/Skeleton";

function Header({ subtitle }: { subtitle: string }) {
  return (
    <section className="flex items-end justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          {subtitle}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          The Lane
        </h1>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
        <Flame className="h-3.5 w-3.5" />
        Finite by design
      </span>
    </section>
  );
}

function Message({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
        {body}
      </p>
      {children && <div className="mt-4 flex justify-center gap-2">{children}</div>}
    </div>
  );
}

const primary =
  "inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2.5 text-xs font-semibold text-accent-ink shadow-glow active:scale-95";
const secondary =
  "inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-4 py-2.5 text-xs font-semibold text-ink active:scale-95";

async function PulseContent() {
  const auth = await getCurrentUserAndProfile();

  if (!auth) {
    return (
      <div className="space-y-5 nook-fade-up">
        <Header subtitle="Welcome" />
        <Message
          title="Your people, one lane"
          body="Sign in to see postcards from the Nooks you belong to and follow."
        >
          <Link href="/auth" className={primary}>
            Sign in
          </Link>
          <Link href="/discover" className={secondary}>
            <Compass className="h-3.5 w-3.5" />
            Discover
          </Link>
        </Message>
      </div>
    );
  }

  if (!auth.profile) redirect("/onboarding");

  const { lane, posts, hasNooks } = await getPulseData(auth.userId);

  if (!hasNooks) {
    return (
      <div className="space-y-5 nook-fade-up">
        <Header subtitle="Quiet street" />
        <Message
          title="Your Lane is empty"
          body="Create a Nook for your people, or follow public Nooks to fill your Lane with postcards."
        >
          <Link href="/create" className={primary}>
            <Plus className="h-3.5 w-3.5" />
            Create a Nook
          </Link>
          <Link href="/discover" className={secondary}>
            <Compass className="h-3.5 w-3.5" />
            Discover
          </Link>
        </Message>
      </div>
    );
  }

  return (
    <div className="space-y-5 nook-fade-up">
      <Header subtitle="Today's circle" />
      <Lane items={lane} />

      {posts.length === 0 ? (
        <Message
          title="No postcards yet"
          body="When a Nook publishes a joint post, it lands here. Add to a Drop Zone to get one started."
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} canReact />
          ))}
        </div>
      )}

      {posts.length > 0 && (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Moon className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-ink">Lights out</p>
          <p className="text-xs text-ink-muted">
            You&apos;re all caught up. Go enjoy your people.
          </p>
        </div>
      )}
    </div>
  );
}

export default function PulsePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <Skeleton className="h-9 w-40" />
          <div className="flex gap-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-14 rounded-t-full" />
            ))}
          </div>
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      }
    >
      <PulseContent />
    </Suspense>
  );
}
