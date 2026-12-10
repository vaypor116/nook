import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ChevronLeft,
  Globe,
  Lock,
  MapPin,
  Settings,
  Sparkles,
  Wand2,
} from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { getNookDetail } from "@/lib/nooks/queries";
import { getNookInvites } from "@/lib/nooks/invites";
import { isFollowingNook } from "@/lib/nooks/discover";
import { getNookContributions, getNookPosts } from "@/lib/posts/queries";
import { timeAgo } from "@/lib/format";
import { getBlockedIds } from "@/lib/safety/blocks";
import { getCheckinStreak, getCheckinsForWeek } from "@/lib/checkins";
import { weekStartISO } from "@/lib/week";
import { NOOK_MEMBER_LIMIT } from "@/lib/nooks/constants";
import { Avatar } from "@/components/nooks/Avatar";
import { AddContribution } from "@/components/nooks/AddContribution";
import { CheckinPanel } from "@/components/nooks/CheckinPanel";
import { DeleteContributionButton } from "@/components/nooks/DeleteContributionButton";
import { DropZoneLive } from "@/components/nooks/DropZoneLive";
import { FollowButton } from "@/components/nooks/FollowButton";
import { InvitePanel } from "@/components/nooks/InvitePanel";
import { LeaveNookButton } from "@/components/nooks/LeaveNookButton";
import { MemberActions } from "@/components/nooks/MemberActions";
import { ShareMomentButton } from "@/components/nooks/ShareMomentButton";
import { BlockButton } from "@/components/safety/BlockButton";
import { ReportButton } from "@/components/safety/ReportButton";
import { ContributionTile } from "@/components/posts/ContributionTile";
import { PostCard } from "@/components/posts/PostCard";
import { Skeleton } from "@/components/ui/Skeleton";

const TABS = [
  { key: "checkin", label: "Check-in" },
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
        <h1 className="mt-3 font-display text-xl font-bold text-ink">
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

function EmptyCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        {icon}
      </div>
      <h2 className="mt-3 text-base font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
        {body}
      </p>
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
    TABS.find((t) => t.key === requestedTab)?.key ??
    (isMember ? "checkin" : "posts");
  const coverNotice = pickParam(query.notice) === "cover";
  const place = [nook.city, nook.country].filter(Boolean).join(", ");

  const canContribute =
    viewerRole === "owner" ||
    viewerRole === "editor" ||
    viewerRole === "contributor";
  const canPublish = viewerRole === "owner" || viewerRole === "editor";

  const blocked = await getBlockedIds(auth.userId);
  const weekStart = weekStartISO();

  const [isFollowing, invites, contributions, posts, checkins, streak] = await Promise.all([
    !isMember ? isFollowingNook(nook.id, auth.userId) : Promise.resolve(false),
    viewerRole === "owner" && tab === "members"
      ? getNookInvites(nook.id)
      : Promise.resolve([]),
    isMember && tab === "drop"
      ? getNookContributions(nook.id, 60, blocked)
      : Promise.resolve([]),
    tab === "posts" ? getNookPosts(nook.id, 20, blocked) : Promise.resolve([]),
    isMember && tab === "checkin"
      ? getCheckinsForWeek(nook.id, weekStart, blocked)
      : Promise.resolve([]),
    isMember && tab === "checkin"
      ? getCheckinStreak(nook.id, auth.userId)
      : Promise.resolve(0),
  ]);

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
        <div className="flex items-center gap-2">
          {viewerRole === "owner" && (
            <Link
              href={`/nooks/${nook.id}/settings`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
            >
              <Settings className="h-3.5 w-3.5" />
              Settings
            </Link>
          )}
          {!isMember && nook.is_public && (
            <FollowButton
              nookId={nook.id}
              userId={auth.userId}
              initialFollowing={isFollowing}
            />
          )}
          {viewerRole !== "owner" && (
            <ReportButton
              targetType="nook"
              targetId={nook.id}
              nookId={nook.id}
              iconOnly
            />
          )}
        </div>
      </div>

      {coverNotice && (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-xs font-medium text-accent">
          Your Nook was created, but the cover photo didn&apos;t upload. You
          can add it again from Settings.
        </p>
      )}

      {/* Header */}
      <section className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)]">
        <div className="relative h-36 w-full bg-cover-fallback">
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
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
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

          {!isMember && (
            <p className="rounded-2xl bg-surface-muted px-4 py-3 text-xs leading-relaxed text-ink-muted">
              You&apos;re viewing a public Nook. Follow it to see its posts in
              your Lane, or ask a member for an invite link to join.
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
              {members.length} of {NOOK_MEMBER_LIMIT} members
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
            className={`flex-1 rounded-full px-1.5 py-2 text-center text-[11px] font-semibold transition-colors ${
              tab === t.key ? "bg-surface text-ink shadow-sm" : "text-ink-muted"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {/* Check-in */}
      {tab === "checkin" &&
        (!isMember ? (
          <EmptyCard
            icon={<Lock className="h-5 w-5" />}
            title="Members only"
            body="Check-ins are how a crew keeps each other on track. Join this Nook to take part."
          />
        ) : (
          <CheckinPanel
            nookId={nook.id}
            viewerId={auth.userId}
            canPost={canContribute}
            weekStart={weekStart}
            entries={checkins}
            memberCount={members.length}
            streak={streak}
          />
        ))}

      {/* Drop Zone */}
      {tab === "drop" && (
        <div className="space-y-4">
          {!isMember ? (
            <EmptyCard
              icon={<Lock className="h-5 w-5" />}
              title="Members only"
              body="The Drop Zone is where members gather raw photos, clips, voice notes and thoughts. Finished posts are on the Posts tab."
            />
          ) : (
            <>
              <DropZoneLive nookId={nook.id} />

              {canContribute ? (
                <AddContribution nookId={nook.id} userId={auth.userId} />
              ) : (
                <p className="rounded-2xl bg-surface-muted px-4 py-3 text-xs text-ink-muted">
                  You&apos;re a viewer here, so you can browse the Drop Zone
                  but not add to it.
                </p>
              )}

              {canPublish && contributions.length > 0 && (
                <Link
                  href={`/nooks/${nook.id}/compose`}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3.5 text-sm font-semibold text-accent-ink shadow-glow transition-transform active:scale-[0.98]"
                >
                  <Wand2 className="h-4 w-4" />
                  Make a joint post
                </Link>
              )}

              {contributions.length === 0 ? (
                <EmptyCard
                  icon={<Sparkles className="h-5 w-5" />}
                  title="Nothing dropped yet"
                  body="Be the first to add a photo, clip, voice note or thought. Everyone in the Nook sees it live."
                />
              ) : (
                <ul className="grid grid-cols-2 gap-3">
                  {contributions.map((c) => (
                    <li
                      key={c.id}
                      className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)]"
                    >
                      <div className="aspect-square overflow-hidden">
                        <ContributionTile item={c} />
                      </div>
                      <div className="flex items-center justify-between gap-2 p-2.5">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <Avatar
                            name={c.author.display_name || c.author.username}
                            url={c.author.avatar_url}
                            size={22}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-ink">
                              {c.author.display_name || c.author.username}
                            </p>
                            <p className="text-[10px] text-ink-muted">
                              {timeAgo(c.created_at)}
                            </p>
                          </div>
                        </div>
                        {c.author_id === auth.userId ? (
                          <DeleteContributionButton
                            contributionId={c.id}
                            mediaPath={c.mediaPath}
                          />
                        ) : (
                          <ReportButton
                            targetType="contribution"
                            targetId={c.id}
                            nookId={nook.id}
                            iconOnly
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}

      {/* Posts */}
      {tab === "posts" && (
        <div className="space-y-4">
          {nook.is_public && isMember && posts.length > 0 && (
            <ShareMomentButton nookId={nook.id} nookName={nook.name} />
          )}

          {canPublish && (
            <Link
              href={`/nooks/${nook.id}/compose`}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-3 text-xs font-semibold text-ink"
            >
              <Wand2 className="h-4 w-4 text-accent" />
              New joint post
            </Link>
          )}

          {posts.length === 0 ? (
            <EmptyCard
              icon={<Sparkles className="h-5 w-5" />}
              title="No joint posts yet"
              body={
                canPublish
                  ? "Pick a few drops from the Drop Zone and publish them together as one post."
                  : "Posts the Nook publishes together will show up here."
              }
            />
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                canReact
                canManage={canPublish}
                showNook={false}
              />
            ))
          )}
        </div>
      )}

      {/* Members */}
      {tab === "members" && (
        <div className="space-y-4">
          {viewerRole === "owner" && (
            <InvitePanel
              nookId={nook.id}
              nookName={nook.name}
              userId={auth.userId}
              initialInvites={invites}
            />
          )}

          {viewerRole === "owner" && members.length >= NOOK_MEMBER_LIMIT && (
            <p className="rounded-2xl bg-surface-muted px-4 py-3 text-xs leading-relaxed text-ink-muted">
              This Nook is full ({NOOK_MEMBER_LIMIT} members). Small groups
              stay close. To bring someone new in, remove a member first, or
              start a second Nook.
            </p>
          )}

          <ul className="divide-y divide-border/70 overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)]">
            {members.map((m) => {
              const displayName = m.profile.display_name || m.profile.username;
              const canManage =
                viewerRole === "owner" &&
                m.role !== "owner" &&
                m.user_id !== auth.userId;

              return (
                <li key={m.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar
                    name={displayName}
                    url={m.profile.avatar_url}
                    size={40}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {displayName}
                      {m.user_id === auth.userId && (
                        <span className="ml-1.5 text-[11px] font-medium text-ink-muted">
                          (you)
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      @{m.profile.username}
                    </p>
                    {m.user_id !== auth.userId && (
                      <div className="mt-1 flex flex-wrap items-center gap-3">
                        <ReportButton
                          targetType="profile"
                          targetId={m.user_id}
                          nookId={nook.id}
                        />
                        <BlockButton blockedId={m.user_id} name={displayName} />
                      </div>
                    )}
                  </div>
                  {canManage ? (
                    <MemberActions
                      memberId={m.id}
                      name={displayName}
                      role={m.role}
                    />
                  ) : (
                    <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent">
                      {ROLE_LABEL[m.role]}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {isMember && viewerRole !== "owner" && (
            <LeaveNookButton nookId={nook.id} userId={auth.userId} />
          )}
        </div>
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
      <NookContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
