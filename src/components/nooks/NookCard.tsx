import Link from "next/link";
import { Globe, Lock, Users } from "lucide-react";
import type { MyNookItem } from "@/lib/nooks/queries";

const ROLE_LABEL: Record<string, string> = {
  owner: "Owner",
  editor: "Editor",
  contributor: "Contributor",
  viewer: "Viewer",
};

export function NookCard({ item }: { item: MyNookItem }) {
  const { nook, signedCoverUrl, role, memberCount } = item;

  return (
    <Link
      href={`/nooks/${nook.id}`}
      className="block overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-soft)] transition-transform active:scale-[0.99]"
    >
      <div className="relative h-28 w-full bg-gradient-to-br from-amber-200/70 via-orange-200/50 to-rose-200/60 dark:from-amber-900/40 dark:via-orange-900/30 dark:to-rose-900/40">
        {signedCoverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={signedCoverUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        )}
        <span className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-surface/90 text-xl backdrop-blur-sm">
          {nook.emoji}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-ink backdrop-blur-sm">
          {nook.is_public ? (
            <Globe className="h-3 w-3" />
          ) : (
            <Lock className="h-3 w-3" />
          )}
          {nook.is_public ? "Public" : "Private"}
        </span>
      </div>

      <div className="space-y-1.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">{nook.name}</h2>
          <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">
            {ROLE_LABEL[role] ?? role}
          </span>
        </div>
        {nook.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
            {nook.description}
          </p>
        )}
        <p className="flex items-center gap-1.5 pt-1 text-[11px] font-medium text-ink-muted">
          <Users className="h-3.5 w-3.5" />
          {memberCount} {memberCount === 1 ? "member" : "members"} · {nook.vibe}
        </p>
      </div>
    </Link>
  );
}
