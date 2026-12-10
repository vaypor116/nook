import { Flame, Target, Trophy } from "lucide-react";
import { Avatar } from "@/components/nooks/Avatar";
import { CheckinForm } from "@/components/nooks/CheckinForm";
import { ReportButton } from "@/components/safety/ReportButton";
import { timeAgo } from "@/lib/format";
import { weekLabel } from "@/lib/week";
import type { CheckinKind, CheckinView } from "@/lib/checkins";

interface CheckinPanelProps {
  nookId: string;
  viewerId: string;
  canPost: boolean;
  weekStart: string;
  entries: CheckinView[];
  memberCount: number;
  streak: number;
}

const SECTIONS: {
  kind: CheckinKind;
  title: string;
  hint: string;
  placeholder: string;
  icon: React.ReactNode;
}[] = [
  {
    kind: "focus",
    title: "My focus this week",
    hint: "Best on Monday. One clear thing you're working on.",
    placeholder: "This week I'm finishing my portfolio homepage…",
    icon: <Target className="h-4 w-4" />,
  },
  {
    kind: "finish",
    title: "What I finished",
    hint: "Best on Friday. Even a small win counts.",
    placeholder: "I shipped the homepage and sent it to two people.",
    icon: <Trophy className="h-4 w-4" />,
  },
];

export function CheckinPanel({
  nookId,
  viewerId,
  canPost,
  weekStart,
  entries,
  memberCount,
  streak,
}: CheckinPanelProps) {
  const checkedIn = new Set(entries.map((e) => e.author_id)).size;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-3xl border border-border bg-surface px-5 py-4 shadow-[var(--shadow-soft)]">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            This week · {weekLabel(weekStart)}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-ink">
            {checkedIn} of {memberCount} checked in
          </p>
        </div>
        {streak > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ember px-3 py-1.5 text-xs font-bold text-white shadow-ember">
            <Flame className="h-3.5 w-3.5 fill-current" />
            {streak} {streak === 1 ? "week" : "weeks"}
          </span>
        )}
      </div>

      {SECTIONS.map((section) => {
        const ofKind = entries.filter((e) => e.kind === section.kind);
        const mine = ofKind.find((e) => e.author_id === viewerId);
        const others = ofKind.filter((e) => e.author_id !== viewerId);

        return (
          <section
            key={section.kind}
            className="space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                {section.icon}
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  {section.title}
                </h2>
                <p className="text-[11px] text-ink-muted">{section.hint}</p>
              </div>
            </div>

            {canPost ? (
              <CheckinForm
                nookId={nookId}
                userId={viewerId}
                weekStart={weekStart}
                kind={section.kind}
                initialBody={mine?.body ?? ""}
                placeholder={section.placeholder}
              />
            ) : (
              <p className="rounded-2xl bg-surface-muted px-4 py-3 text-xs text-ink-muted">
                Viewers can read check-ins but not post them.
              </p>
            )}

            {others.length > 0 && (
              <ul className="divide-y divide-border/70 border-t border-border/70">
                {others.map((entry) => (
                  <li key={entry.id} className="flex gap-3 py-3">
                    <Avatar
                      name={entry.author.display_name || entry.author.username}
                      url={entry.author.avatar_url}
                      size={32}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-ink">
                        {entry.author.display_name || entry.author.username}
                        <span className="ml-1.5 font-normal text-ink-muted">
                          {timeAgo(entry.created_at)}
                        </span>
                      </p>
                      <p className="mt-0.5 break-words text-sm leading-relaxed text-ink">
                        {entry.body}
                      </p>
                    </div>
                    <ReportButton
                      targetType="checkin"
                      targetId={entry.id}
                      nookId={nookId}
                      iconOnly
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
