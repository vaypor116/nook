import Link from "next/link";
import { Avatar } from "@/components/nooks/Avatar";
import { creditLine, timeAgo } from "@/lib/format";
import type { PostView } from "@/types/posts";
import { DeletePostButton } from "./DeletePostButton";
import { ReportButton } from "@/components/safety/ReportButton";
import { LanternButton } from "./LanternButton";
import { PostMedia } from "./PostMedia";

interface PostCardProps {
  post: PostView;
  canReact: boolean;
  canManage?: boolean;
  showNook?: boolean;
}

/** A Joint Post, presented as a postcard from the whole Nook. */
export function PostCard({
  post,
  canReact,
  canManage = false,
  showNook = true,
}: PostCardProps) {
  const names = post.credits.map((c) => c.display_name || c.username);

  return (
    <article className="space-y-3 rounded-3xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
      <header className="flex items-center justify-between gap-3">
        {showNook ? (
          <Link
            href={`/nooks/${post.nook.id}`}
            className="flex min-w-0 items-center gap-3"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-xl">
              {post.nook.emoji}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">
                {post.nook.name}
              </span>
              <span className="block text-xs text-ink-muted">
                {timeAgo(post.published_at)}
              </span>
            </span>
          </Link>
        ) : (
          <p className="text-xs font-medium text-ink-muted">
            {timeAgo(post.published_at)}
          </p>
        )}
        <div className="flex shrink-0 items-center gap-0.5">
          <ReportButton
            targetType="post"
            targetId={post.id}
            nookId={post.nook_id}
            iconOnly
          />
          {canManage && <DeletePostButton postId={post.id} />}
        </div>
      </header>

      {(post.title || post.caption) && (
        <div className="space-y-1">
          {post.title && (
            <h3 className="font-display text-base font-bold tracking-tight text-ink">
              {post.title}
            </h3>
          )}
          {post.caption && (
            <p className="text-sm leading-relaxed text-ink-muted">
              {post.caption}
            </p>
          )}
        </div>
      )}

      <PostMedia layout={post.layout_type} items={post.items} />

      <footer className="flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex -space-x-2">
            {post.credits.slice(0, 4).map((c) => (
              <Avatar
                key={c.id}
                name={c.display_name || c.username}
                url={c.avatar_url}
                size={24}
                className="ring-2 ring-surface"
              />
            ))}
          </div>
          <p className="truncate text-[11px] font-medium text-ink-muted">
            made by {creditLine(names)}
          </p>
        </div>
        <LanternButton
          postId={post.id}
          initialCount={post.lanternCount}
          initialLit={post.viewerHasLit}
          canReact={canReact}
        />
      </footer>
    </article>
  );
}
