import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  getCurrentUserAndProfile,
  safeNextPath,
} from "@/lib/supabase/auth-helpers";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Skeleton } from "@/components/ui/Skeleton";

async function OnboardingContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [auth, params] = await Promise.all([
    getCurrentUserAndProfile(),
    searchParams,
  ]);

  if (!auth) {
    redirect("/auth");
  }

  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = safeNextPath(rawNext, "/pulse");

  return (
    <div className="mx-auto max-w-sm py-6 space-y-5 nook-fade-up">
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-wider text-accent">
          Almost inside
        </p>
        <h1 className="mt-1 font-display text-2xl font-medium text-ink">
          Set up your profile
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          This is how your Nooks credit your drops—never as follower counts.
        </p>
      </div>

      <ProfileForm
        userId={auth.userId}
        email={auth.email}
        initialProfile={auth.profile}
        mode="onboarding"
        nextPath={nextPath}
      />
    </div>
  );
}

export default function OnboardingPage(props: PageProps<"/onboarding">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-sm space-y-4 py-8">
          <Skeleton className="mx-auto h-8 w-48" />
          <Skeleton className="h-96 w-full rounded-3xl" />
        </div>
      }
    >
      <OnboardingContent searchParams={props.searchParams} />
    </Suspense>
  );
}
