import { Suspense } from "react";
import Link from "next/link";
import { Globe, MapPin, Search, Users } from "lucide-react";
import { getCurrentUserAndProfile } from "@/lib/supabase/auth-helpers";
import { searchPublicNooks } from "@/lib/nooks/discover";
import { INTEREST_SUGGESTIONS } from "@/lib/nooks/constants";
import { FollowButton } from "@/components/nooks/FollowButton";
import { Skeleton } from "@/components/ui/Skeleton";

function pick(raw: string | string[] | undefined): string {
  return (Array.isArray(raw) ? raw[0] : raw) ?? "";
}

function hrefWith(params: Record<string, string>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const qs = sp.toString();
  return qs ? `/discover?${qs}` : "/discover";
}

async function DiscoverContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = pick(sp.q);
  const tag = pick(sp.tag);
  const country = pick(sp.country);

  const auth = await getCurrentUserAndProfile();
  const viewerId = auth?.userId ?? null;
  const results = await searchPublicNooks({ q, tag, country }, viewerId);
  const filtering = !!(q || tag || country);

  return (
    <div className="space-y-5 nook-fade-up">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Find your people
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Discover
        </h1>
      </div>

      <form method="get" action="/discover" className="space-y-2">
        {tag && <input type="hidden" name="tag" value={tag} />}
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search Nooks"
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3">
          <MapPin className="h-4 w-4 shrink-0 text-ink-muted" />
          <input
            name="country"
            defaultValue={country}
            placeholder="Country (e.g. Nigeria)"
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-accent-ink"
          >
            Search
          </button>
        </div>
      </form>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <Link
          href={hrefWith({ q, country })}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
            !tag ? "bg-accent text-accent-ink" : "border border-border bg-surface text-ink-muted"
          }`}
        >
          All
        </Link>
        {INTEREST_SUGGESTIONS.map((t) => (
          <Link
            key={t}
            href={hrefWith({ q, country, tag: t })}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
              tag === t
                ? "bg-accent text-accent-ink"
                : "border border-border bg-surface text-ink-muted"
            }`}
          >
            {t}
          </Link>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
          <h2 className="text-base font-semibold text-ink">
            {filtering ? "No Nooks match that" : "No public Nooks yet"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
            {filtering
              ? "Try a different word, interest or country."
              : "Be the first. Create a public Nook and invite your people."}
          </p>
          <Link
            href={filtering ? "/discover" : "/create"}
            className="mt-4 inline-block text-xs font-semibold text-accent"
          >
            {filtering ? "Clear filters" : "Create a Nook"}
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {results.map(({ nook, coverUrl, memberCount, isFollowing, isMember }) => (
            <li
              key={nook.id}
              className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)]"
            >
              <Link href={`/nooks/${nook.id}`} className="block">
                <div className="relative h-24 w-full bg-cover-fallback">
                  {coverUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverUrl} alt="" className="h-full w-full object-cover" />
                  )}
                  <span className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-surface/90 text-xl backdrop-blur-sm">
                    {nook.emoji}
                  </span>
                </div>
              </Link>
              <div className="flex items-start justify-between gap-3 p-4">
                <Link href={`/nooks/${nook.id}`} className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-ink">
                    {nook.name}
                  </h2>
                  {nook.description && (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {nook.description}
                    </p>
                  )}
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {memberCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {nook.vibe}
                    </span>
                    {(nook.city || nook.country) && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {[nook.city, nook.country].filter(Boolean).join(", ")}
                      </span>
                    )}
                  </p>
                </Link>
                {isMember ? (
                  <span className="shrink-0 rounded-full bg-accent-soft px-3 py-1.5 text-[11px] font-semibold text-accent">
                    Member
                  </span>
                ) : (
                  <FollowButton
                    nookId={nook.id}
                    userId={viewerId}
                    initialFollowing={isFollowing}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function DiscoverPage(props: PageProps<"/discover">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-44 w-full rounded-3xl" />
          <Skeleton className="h-44 w-full rounded-3xl" />
        </div>
      }
    >
      <DiscoverContent searchParams={props.searchParams} />
    </Suspense>
  );
}
