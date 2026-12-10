import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { NookForm } from "@/components/nooks/NookForm";
import { Skeleton } from "@/components/ui/Skeleton";

async function CreateContent() {
  const auth = await getCurrentUserAndProfile();

  if (!auth) {
    redirect("/auth?next=/create");
  }
  if (!auth.profile) {
    redirect("/onboarding");
  }

  return (
    <div className="space-y-5 nook-fade-up">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Start a group
        </p>
        <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
          Create a Nook
        </h1>
      </div>

      <NookForm userId={auth.userId} mode="create" />
    </div>
  );
}

export default function CreateNookPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-40 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <CreateContent />
    </Suspense>
  );
}
