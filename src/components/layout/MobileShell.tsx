import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { BottomTabBar } from "./BottomTabBar";

export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col sm:border-x sm:border-border/60">
        <AppHeader />
        <main className="flex-1 px-4 pb-24 pt-4">{children}</main>
        <BottomTabBar />
      </div>
    </div>
  );
}
