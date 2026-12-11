import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "@/lib/commission-status";

export type BadgeTone = StatusTone | "muted";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-ink/5 text-warmgray",
  muted: "bg-ink/5 text-warmgray",
  mustard: "bg-mustard/30 text-ink",
  terracotta: "bg-terracotta/15 text-terracotta-deep",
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
