import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { LEGAL } from "@/lib/legal";

export function LegalLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="space-y-5 pb-8 nook-fade-up">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted"
      >
        <ChevronLeft className="h-4 w-4" />
        Back
      </Link>
      <header>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Last updated {LEGAL.updated}
        </p>
      </header>
      <div className="space-y-5 text-sm leading-relaxed text-ink-muted [&_h2]:mb-1.5 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-ink [&_li]:ml-4 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:space-y-1">
        {children}
      </div>
    </article>
  );
}
