import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Lift on hover — for cards that navigate or expand. */
  interactive?: boolean;
}

/** Floating glass surface — the base container of the design system. */
export function Card({ children, className, interactive }: CardProps) {
  return (
    <div className={cn("glass-card p-5", interactive && "glass-card--hover", className)}>
      {children}
    </div>
  );
}
