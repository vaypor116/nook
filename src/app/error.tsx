"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <h1 className="font-display text-xl font-bold text-ink">
        Something went wrong
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
        That wasn&apos;t supposed to happen. Give it another try.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-accent-ink shadow-glow active:scale-95"
      >
        Try again
      </button>
    </div>
  );
}
