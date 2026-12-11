import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "@/lib/commission-status";

export type BadgeTone = StatusTone | "muted";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-rose/5 text-mauve",
  muted: "bg-rose/5 text-mauve",
  petal: "bg-petal/30 text-ink",
  rose: "bg-rose/15 text-rose-deep",
  success: "bg-emerald-600/10 text-emerald-800",
  warning: "bg-amber-500/20 text-amber-900",
  error: "bg-red-600/10 text-red-800",
  info: "bg-sky-600/10 text-sky-800",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill px-2.5 py-1 text-xs font-semibold",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
