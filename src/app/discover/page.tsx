import { Compass, MapPin } from "lucide-react";

const SAMPLE_INTERESTS = ["Film", "Ceramics", "Walks", "Cooking", "Sound", "Books"];

export default function DiscoverPage() {
  return (
    <div className="space-y-5 nook-fade-up">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Explore public circles
        </p>
        <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
          Discover
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_INTERESTS.map((tag, index) => (
          <span
            key={tag}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
              index === 0
                ? "bg-accent text-accent-ink"
                : "border border-border bg-surface text-ink-muted"
            }`}
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="rounded-3xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Compass className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-ink">
          Browse by interest &amp; city
        </h2>
        <p className="mx-auto mt-1.5 flex max-w-xs items-center justify-center gap-1 text-xs text-ink-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          Public Nooks filtered by vibe, city, and country arrive after auth &amp;
          schema setup.
        </p>
      </div>
    </div>
  );
}
