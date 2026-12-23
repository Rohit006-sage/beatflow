import type { ReactNode } from "react";

export function SectionHeader({
  title,
  kicker,
  action,
}: {
  title: string;
  kicker?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between mb-5">
      <div>
        {kicker && (
          <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-1">
            // {kicker}
          </div>
        )}
        <h2 className="text-display-section">{title}</h2>
      </div>
      {action}
    </div>
  );
}
