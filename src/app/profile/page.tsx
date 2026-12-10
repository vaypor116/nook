import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ThemeSelector } from "@/components/profile/ThemeSelector";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Skeleton } from "@/components/ui/Skeleton";

async function ProfileContent() {
  const auth = await getCurrentUserAndProfile();

  if (!auth) {
    redirect("/auth?next=/profile");
  }

  return (
    <div className="space-y-5 nook-fade-up">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          You
        </p>
        <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
          Profile
        </h1>
      </div>

      <ProfileForm
        userId={auth.userId}
        email={auth.email}
        initialProfile={auth.profile}
        mode="profile"
      />

      <ThemeSelector />

      <SignOutButton />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-72 w-full rounded-3xl" />
          <Skeleton className="h-28 w-full rounded-3xl" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
