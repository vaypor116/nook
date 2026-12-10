import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <p className="text-4xl">🪴</p>
      <h1 className="mt-3 font-display text-xl font-bold text-ink">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
        It may have moved, or the link might be wrong.
      </p>
      <Link
        href="/pulse"
        className="mt-4 inline-block rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-accent-ink shadow-glow active:scale-95"
      >
        Back to The Lane
      </Link>
    </div>
  );
}
