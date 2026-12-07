"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NookLogo } from "@/components/ui/NookLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const ROUTE_TITLES: Record<string, string> = {
  "/pulse": "Pulse",
  "/nooks": "My Nooks",
  "/create": "New Nook",
  "/discover": "Discover",
  "/profile": "Profile",
};

const HIDDEN_HEADER_PREFIXES = ["/auth", "/onboarding", "/invite", "/moments"];

export function AppHeader() {
  const pathname = usePathname();

  if (HIDDEN_HEADER_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const matchedTitle =
    Object.entries(ROUTE_TITLES).find(([route]) =>
      pathname.startsWith(route)
    )?.[1] ?? "Nook";

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-bg/85 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between px-4">
        <Link
          href="/pulse"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <NookLogo className="h-8 w-8" />
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-xl font-medium tracking-tight text-ink">
              Nook
            </span>
            {matchedTitle !== "Nook" && (
              <span className="text-xs font-medium text-ink-muted">
                · {matchedTitle}
              </span>
            )}
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
