import type { ReactNode } from "react";

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SectionHeader({ title, description, action }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{description}</p>}
      </div>
      {action}
    </div>
  );
}
