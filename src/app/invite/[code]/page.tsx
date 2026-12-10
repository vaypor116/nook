import { Suspense } from "react";
import Link from "next/link";
import { Link2Off, Users } from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { getInvitePreview } from "@/lib/nooks/invites";
import { resolveNookMediaUrl } from "@/lib/media/storage";
import { createClient } from "@/lib/supabase/server";
import { AcceptInviteButton } from "@/components/nooks/AcceptInviteButton";
import { Skeleton } from "@/components/ui/Skeleton";

const ROLE_COPY: Record<string, string> = {
  editor: "an editor",
  contributor: "a contributor",
  viewer: "a viewer",
};

function InviteProblem({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-sm py-10">
      <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Link2Off className="h-5 w-5" />
        </div>
        <h1 className="mt-3 font-display text-xl font-bold text-ink">
          {title}
        </h1>
        <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
          {body}
        </p>
        <Link
          href="/pulse"
          className="mt-5 inline-block text-xs font-semibold text-accent"
        >
          Go to Nook
        </Link>
      </div>
    </div>
  );
}

async function InviteContent({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  const preview = await getInvitePreview(code);
  if (!preview) {
    return (
      <InviteProblem
        title="Invite not found"
        body="This link may be wrong or may have been removed. Ask the person who sent it for a new one."
      />
    );
  }
  if (!preview.is_valid) {
    return (
      <InviteProblem
        title="This invite has ended"
        body="It has expired or reached its limit. Ask the owner of the Nook for a fresh link."
      />
    );
  }

  const supabase = await createClient();
  const [coverUrl, auth] = await Promise.all([
    resolveNookMediaUrl(supabase, preview.nook_cover_url),
    getCurrentUserAndProfile(),
  ]);

  const invitePath = `/invite/${code}`;

  return (
    <div className="mx-auto max-w-sm space-y-5 py-4 nook-fade-up">
      <p className="text-center text-xs font-medium uppercase tracking-wider text-accent">
        {preview.inviter_name} invited you
      </p>

      <section className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)]">
        <div className="relative h-36 w-full bg-cover-fallback">
          {coverUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverUrl} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="space-y-2 p-5">
          <div className="-mt-12 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface text-3xl shadow-sm">
            {preview.nook_emoji}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            {preview.nook_name}
          </h1>
          {preview.nook_description && (
            <p className="text-sm leading-relaxed text-ink-muted">
              {preview.nook_description}
            </p>
          )}
          <p className="flex items-center gap-1.5 pt-1 text-xs font-medium text-ink-muted">
            <Users className="h-3.5 w-3.5" />
            {preview.member_count}{" "}
            {preview.member_count === 1 ? "member" : "members"} ·{" "}
            {preview.nook_vibe}
          </p>
        </div>
      </section>

      <p className="text-center text-xs text-ink-muted">
        You&apos;ll join as{" "}
        <span className="font-semibold text-ink">
          {ROLE_COPY[preview.granted_role] ?? preview.granted_role}
        </span>
        .
      </p>

      {!auth ? (
        <div className="space-y-2">
          <Link
            href={`/auth?next=${encodeURIComponent(invitePath)}`}
            className="flex w-full items-center justify-center rounded-full bg-brand px-5 py-3.5 text-sm font-semibold text-accent-ink shadow-glow transition-transform active:scale-[0.98]"
          >
            Sign in to join
          </Link>
          <p className="text-center text-[11px] text-ink-muted">
            New here? You can create an account on the next screen.
          </p>
        </div>
      ) : !auth.profile ? (
        <Link
          href={`/onboarding?next=${encodeURIComponent(invitePath)}`}
          className="flex w-full items-center justify-center rounded-full bg-brand px-5 py-3.5 text-sm font-semibold text-accent-ink shadow-glow transition-transform active:scale-[0.98]"
        >
          Finish your profile to join
        </Link>
      ) : (
        <AcceptInviteButton code={code} />
      )}
    </div>
  );
}

export default function InvitePage(props: PageProps<"/invite/[code]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-sm space-y-4 py-6">
          <Skeleton className="mx-auto h-4 w-40" />
          <Skeleton className="h-64 w-full rounded-3xl" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      }
    >
      <InviteContent params={props.params} />
    </Suspense>
  );
}
