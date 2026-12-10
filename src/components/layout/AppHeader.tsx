"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NookLogo } from "@/components/ui/NookLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { createClient } from "@/lib/supabase/client";

const ROUTE_TITLES: Record<string, string> = {
  "/pulse": "Pulse",
  "/nooks": "My Nooks",
  "/create": "New Nook",
  "/discover": "Discover",
  "/profile": "Profile",
};

const HIDDEN_HEADER_PREFIXES = ["/auth", "/onboarding", "/invite", "/moments"];

interface HeaderUser {
  id: string;
  label: string;
  avatarUrl: string | null;
}

export function AppHeader() {
  const pathname = usePathname();
  const [headerUser, setHeaderUser] = useState<HeaderUser | null | undefined>(
    undefined
  );

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!mounted) return;
      if (!user) {
        setHeaderUser(null);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (!mounted) return;
      const name =
        profile?.display_name ||
        (user.user_metadata?.display_name as string | undefined) ||
        user.email ||
        "N";
      setHeaderUser({
        id: user.id,
        label: name.trim().charAt(0).toUpperCase() || "N",
        avatarUrl: profile?.avatar_url ?? null,
      });
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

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
            <span className="font-display text-xl font-medium tracking-tight text-ink">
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
          {headerUser === null && (
            <Link
              href="/auth"
              className="inline-flex h-9 items-center rounded-full bg-accent px-3.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-95"
            >
              Sign in
            </Link>
          )}
          {headerUser && (
            <Link
              href="/profile"
              aria-label="Your profile"
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border bg-accent-soft text-xs font-semibold text-accent transition-transform active:scale-95"
            >
              {headerUser.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={headerUser.avatarUrl}
                  alt="Your avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{headerUser.label}</span>
              )}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
