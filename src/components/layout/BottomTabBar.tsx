"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Flame,
  LayoutGrid,
  Plus,
  User,
} from "lucide-react";

const HIDDEN_TAB_PREFIXES = ["/auth", "/onboarding", "/invite", "/moments"];

const TABS = [
  { href: "/pulse", label: "Pulse", icon: Flame },
  { href: "/nooks", label: "My Nooks", icon: LayoutGrid },
  { href: "/create", label: "Create", icon: Plus, isPrimary: true },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/profile", label: "Profile", icon: User },
] as const;

export function BottomTabBar() {
  const pathname = usePathname();

  if (
    HIDDEN_TAB_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    pathname.endsWith("/compose")
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-lg -translate-x-1/2 border-t border-border/80 bg-surface/92 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex h-16 items-center justify-around px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            pathname === tab.href ||
            (tab.href !== "/create" && pathname.startsWith(`${tab.href}/`));

          if ("isPrimary" in tab && tab.isPrimary) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label="Create a Nook"
                className="group flex flex-col items-center justify-center px-2"
              >
                <span
                  className={`flex h-11 w-14 items-center justify-center rounded-2xl transition-all duration-150 active:scale-95 ${
                    isActive
                      ? "bg-accent-hover text-accent-ink shadow-md ring-4 ring-accent-soft"
                      : "bg-accent text-accent-ink shadow-sm group-hover:bg-accent-hover"
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.4} />
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex min-w-[60px] flex-col items-center justify-center gap-1 rounded-2xl px-2.5 py-1.5 text-[11px] font-medium transition-all duration-150 active:scale-95 ${
                isActive
                  ? "text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                  isActive ? "bg-accent-soft" : "bg-transparent"
                }`}
              >
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={isActive ? 2.25 : 1.85}
                />
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
