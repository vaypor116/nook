import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ChevronLeft,
  Globe,
  ImageIcon,
  Lock,
  MapPin,
  Settings,
  Sparkles,
} from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { getNookDetail } from "@/lib/nooks/queries";
import { Avatar } from "@/components/nooks/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";

const TABS = [
  { key: "drop", label: "Drop Zone" },
  { key: "posts", label: "Posts" },
  { key: "members", label: "Members" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const ROLE_LABEL: Record<string, string> = {
  owner: "Owner",
  editor: "Editor",
  contributor: "Contributor",
  viewer: "Viewer",
};

function pickParam(raw: string | string[] | undefined): string | undefined {
  return Array.isArray(raw) ? raw[0] : raw;
}

function PrivateNook() {
  return (
    <div className="space-y-5 nook-fade-up">
      <Link
        href="/nooks"
        className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted"
      >
        <ChevronLeft className="h-4 w-4" />
        My Nooks
      </Link>
      <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-3 font-serif text-xl font-medium text-ink">
          This Nook is private
        </h1>
        <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
          It may be invite-only, or it may not exist. If someone shared it with
          you, ask them for an invite link.
        </p>
      </div>
    </div>
  );
}

async function NookContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;

  const auth = await getCurrentUserAndProfile();
  if (!auth) {
    redirect(`/auth?next=/nooks/${id}`);
  }
  if (!auth.profile) {
    redirect("/onboarding");
  }

  const detail = await getNookDetail(id, auth.userId);
  if (!detail) {
    return <PrivateNook />;
  }

  const { nook, signedCoverUrl, viewerRole, isMember, members } = detail;

  const requestedTab = pickParam(query.tab);
  const tab: TabKey =
    TABS.find((t) => t.key === requestedTab)?.key ?? "drop";
  const coverNotice = pickParam(query.notice) === "cover";
  const place = [nook.city, nook.country].filter(Boolean).join(", ");

  return (
    <div className="space-y-5 nook-fade-up">
      <div className="flex items-center justify-between">
        <Link
          href="/nooks"
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted"
        >
          <ChevronLeft className="h-4 w-4" />
          My Nooks
        </Link>
        {viewerRole === "owner" && (
          <Link
            href={`/nooks/${nook.id}/settings`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
          >
            <Settings className="h-3.5 w-3.5" />
            Settings
          </Link>
        )}
      </div>

      {coverNotice && (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-xs font-medium text-accent">
          Your Nook was created, but the cover photo didn&apos;t upload. You
          can add it again from Settings.
        </p>
      )}

      {/* Header */}
      <section className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)]">
        <div className="relative h-36 w-full bg-gradient-to-br from-amber-200/70 via-orange-200/50 to-rose-200/60 dark:from-amber-900/40 dark:via-orange-900/30 dark:to-rose-900/40">
          {signedCoverUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={signedCoverUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="space-y-3 p-5">
          <div className="-mt-12 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface text-3xl shadow-sm">
            {nook.emoji}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
              {nook.name}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink-muted">
              {nook.is_public ? (
                <Globe className="h-3 w-3" />
              ) : (
                <Lock className="h-3 w-3" />
              )}
              {nook.is_public ? "Public" : "Private"}
            </span>
            {viewerRole && (
              <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent">
                {ROLE_LABEL[viewerRole]}
              </span>
            )}
          </div>

          {nook.description && (
            <p className="text-sm leading-relaxed text-ink-muted">
              {nook.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-ink-muted">
            <span className="rounded-full border border-border px-2.5 py-1">
              {nook.vibe}
            </span>
            {place && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {place}
              </span>
            )}
            {nook.interest_tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-surface-muted px-2.5 py-1"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Member stack */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex -space-x-2">
              {members.slice(0, 5).map((m) => (
                <Avatar
                  key={m.id}
                  name={m.profile.display_name || m.profile.username}
                  url={m.profile.avatar_url}
                  size={30}
                  className="ring-2 ring-surface"
                />
              ))}
            </div>
            <p className="text-xs font-medium text-ink-muted">
              {members.length} {members.length === 1 ? "member" : "members"}
            </p>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <nav
        aria-label="Nook sections"
        className="flex gap-1 rounded-full bg-surface-muted p-1"
      >
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/nooks/${nook.id}?tab=${t.key}`}
            replace
            scroll={false}
            aria-current={tab === t.key ? "page" : undefined}
            className={`flex-1 rounded-full px-3 py-2 text-center text-xs font-semibold transition-colors ${
              tab === t.key
                ? "bg-surface text-ink shadow-sm"
                : "text-ink-muted"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {/* Tab content */}
      {tab === "drop" && (
        <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <ImageIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-ink">
            Drop Zone
          </h2>
          <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
            {isMember
              ? "This is where members will add photos, clips, voice notes and thoughts. Coming in the next stage."
              : "Only members can add to the Drop Zone."}
          </p>
        </div>
      )}

      {tab === "posts" && (
        <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-ink">
            No joint posts yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
            Posts the Nook publishes together will show up here.
          </p>
        </div>
      )}

      {tab === "members" && (
        <ul className="divide-y divide-border/70 overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-4 py-3">
              <Avatar
                name={m.profile.display_name || m.profile.username}
                url={m.profile.avatar_url}
                size={40}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {m.profile.display_name || m.profile.username}
                </p>
                <p className="truncate text-xs text-ink-muted">
                  @{m.profile.username}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent">
                {ROLE_LABEL[m.role]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function NookDetailPage(props: PageProps<"/nooks/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-72 w-full rounded-3xl" />
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-40 w-full rounded-3xl" />
        </div>
      }
    >
      <NookContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}
