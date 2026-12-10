import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { getNookDetail } from "@/lib/nooks/queries";
import { NookForm } from "@/components/nooks/NookForm";
import { Skeleton } from "@/components/ui/Skeleton";

async function SettingsContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const auth = await getCurrentUserAndProfile();
  if (!auth) {
    redirect(`/auth?next=/nooks/${id}/settings`);
  }

  const detail = await getNookDetail(id, auth.userId);
  if (!detail || detail.viewerRole !== "owner") {
    redirect(`/nooks/${id}`);
  }

  return (
    <div className="space-y-5 nook-fade-up">
      <Link
        href={`/nooks/${id}`}
        className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Nook
      </Link>

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Owner settings
        </p>
        <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
          Edit Nook
        </h1>
      </div>

      <NookForm
        userId={auth.userId}
        mode="edit"
        nook={detail.nook}
        coverPreviewUrl={detail.signedCoverUrl}
      />
    </div>
  );
}

export default function NookSettingsPage(
  props: PageProps<"/nooks/[id]/settings">
) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <SettingsContent params={props.params} />
    </Suspense>
  );
}
