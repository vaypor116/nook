import Link from "next/link";
import type { LaneItem } from "@/types/posts";

/** The Lane: a street of windows. A lit window means something new inside. */
export function Lane({ items }: { items: LaneItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Your Nooks"
      className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
    >
      {items.map((item) => (
        <Link
          key={item.id}
          href={`/nooks/${item.id}`}
          className="group flex w-16 shrink-0 flex-col items-center gap-1.5"
        >
          <span
            className={`relative flex h-16 w-14 items-center justify-center rounded-t-full rounded-b-xl border-2 text-2xl transition-transform group-active:scale-95 ${
              item.lit
                ? "border-transparent bg-ember text-white shadow-ember"
                : "border-border bg-surface-muted"
            }`}
          >
            <span className={item.lit ? "" : "opacity-60 grayscale"}>
              {item.emoji}
            </span>
            {item.lit && (
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-bg bg-ember" />
            )}
          </span>
          <span
            className={`w-full truncate text-center text-[11px] font-medium ${
              item.lit ? "text-ink" : "text-ink-muted"
            }`}
          >
            {item.name}
          </span>
        </Link>
      ))}
    </nav>
  );
}
