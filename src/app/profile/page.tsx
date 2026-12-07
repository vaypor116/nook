"use client";

import { Monitor, Moon, Sun, User } from "lucide-react";
import {
  useTheme,
  type ThemePreference,
} from "@/components/theme/ThemeProvider";

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function ProfilePage() {
  const { preference, setTheme } = useTheme();

  return (
    <div className="space-y-5 nook-fade-up">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          You
        </p>
        <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
          Profile
        </h1>
      </div>

      <div className="flex items-center gap-4 rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <User className="h-6 w-6" />
        </div>
        <div>
          <p className="text-base font-semibold text-ink">Guest Preview</p>
          <p className="text-xs text-ink-muted">
            Auth &amp; profile editing arrive in Stage 3. No personal vanity
            counts—ever.
          </p>
        </div>
      </div>

      <section className="rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
        <h2 className="text-sm font-semibold text-ink">Appearance</h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Choose warm linen light mode, espresso dark mode, or follow your
          device.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = preference === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-medium transition-all active:scale-95 ${
                  active
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-bg text-ink-muted hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {option.label}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
