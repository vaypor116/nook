import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { getNookDetail } from "@/lib/nooks/queries";
import { getNookContributions } from "@/lib/posts/queries";
import { PostComposer } from "@/components/nooks/PostComposer";
import { Skeleton } from "@/components/ui/Skeleton";

async function ComposeContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const auth = await getCurrentUserAndProfile();
  if (!auth) redirect(`/auth?next=/nooks/${id}/compose`);
  if (!auth.profile) redirect("/onboarding");

  const detail = await getNookDetail(id, auth.userId);
  if (
    !detail ||
    (detail.viewerRole !== "owner" && detail.viewerRole !== "editor")
  ) {
    redirect(`/nooks/${id}`);
  }

  const contributions = await getNookContributions(id, 80);

  return (
    <div className="space-y-5 nook-fade-up">
      <Link
        href={`/nooks/${id}`}
        className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to {detail.nook.name}
      </Link>

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Joint post
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Stitch it together
        </h1>
      </div>

      <PostComposer nookId={id} contributions={contributions} />
    </div>
  );
}

export default function ComposePage(props: PageProps<"/nooks/[id]/compose">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <ComposeContent params={props.params} />
    </Suspense>
  );
}
