import { Mic, Play } from "lucide-react";
import { formatDuration } from "@/lib/format";
import type { ContributionView } from "@/types/posts";

/** Fills its parent. The parent decides the size / aspect ratio. */
export function ContributionTile({ item }: { item: ContributionView }) {
  if (item.type === "photo") {
    return item.mediaUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.mediaUrl}
        alt={`Photo by ${item.author.display_name}`}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    ) : (
      <Placeholder label="Photo unavailable" />
    );
  }

  if (item.type === "video") {
    return item.mediaUrl ? (
      <video
        src={item.mediaUrl}
        controls
        playsInline
        preload="metadata"
        className="h-full w-full bg-black object-cover"
      />
    ) : (
      <Placeholder label="Video unavailable" icon={<Play className="h-5 w-5" />} />
    );
  }

  if (item.type === "voice") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-accent-soft p-4 text-accent">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface shadow-sm">
          <Mic className="h-5 w-5" />
        </span>
        <p className="text-[11px] font-semibold">
          Voice note · {formatDuration(item.duration_sec)}
        </p>
        {item.mediaUrl && (
          <audio
            src={item.mediaUrl}
            controls
            preload="none"
            className="h-8 w-full max-w-[14rem]"
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-surface-muted p-4">
      <p className="line-clamp-6 text-center font-display text-sm font-semibold leading-snug text-ink">
        &ldquo;{item.text_content}&rdquo;
      </p>
    </div>
  );
}

function Placeholder({
  label,
  icon,
}: {
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-surface-muted text-ink-muted">
      {icon}
      <span className="text-[11px] font-medium">{label}</span>
    </div>
  );
}
