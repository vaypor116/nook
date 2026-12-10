import { Suspense, type ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { BottomTabBar } from "./BottomTabBar";

export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col sm:border-x sm:border-border/60">
        {/* usePathname() is only known at request time on dynamic routes,
            so the header and tab bar stream in behind a boundary. */}
        <Suspense fallback={<div className="h-14 border-b border-border/80" />}>
          <AppHeader />
        </Suspense>
        <main className="flex-1 px-4 pb-24 pt-4">{children}</main>
        <Suspense fallback={null}>
          <BottomTabBar />
        </Suspense>
      </div>
    </div>
  );
}
