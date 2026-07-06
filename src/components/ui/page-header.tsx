import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: ReactNode; // right-aligned actions
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <header className="rise-in mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.01em] text-[var(--ink-primary)]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-[15px] text-[var(--ink-secondary)]">{description}</p>
        )}
      </div>
      {children}
    </header>
  );
}
