import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export type BadgeTone =
  | "sky"
  | "teal"
  | "mint"
  | "violet"
  | "amber"
  | "rose"
  | "neutral"
  | "critical";

const TONES: Record<BadgeTone, string> = {
  sky: "bg-[var(--brand-sky-soft)] text-[#1a5cae]",
  teal: "bg-[var(--brand-teal-soft)] text-[#0b6f66]",
  mint: "bg-[var(--brand-mint-soft)] text-[#1d7442]",
  violet: "bg-[var(--brand-violet-soft)] text-[#4d3fa3]",
  amber: "bg-[var(--brand-amber-soft)] text-[#8a5b00]",
  rose: "bg-[var(--brand-rose-soft)] text-[#a83355]",
  neutral: "bg-[var(--surface-inset)] text-[var(--ink-secondary)]",
  critical: "bg-[var(--status-critical-soft)] text-[#a32e2e]",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
