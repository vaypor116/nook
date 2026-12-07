"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink active:scale-95"
    >
      <Sun className="hidden h-4 w-4 dark:block" strokeWidth={2} />
      <Moon className="block h-4 w-4 dark:hidden" strokeWidth={2} />
    </button>
  );
}
