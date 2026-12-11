import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "success" | "error" | "warning" | "info";

const TONES: Record<Tone, string> = {
  success: "border-emerald-700/20 bg-emerald-600/10 text-emerald-900",
  error: "border-red-700/20 bg-red-600/10 text-red-900",
  warning: "border-amber-700/25 bg-amber-500/15 text-amber-900",
  info: "border-sky-700/20 bg-sky-600/10 text-sky-900",
};

export function Alert({
  tone = "info",
  title,
  className,
  children,
}: {
  tone?: Tone;
  title?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-card border px-5 py-4 text-sm", TONES[tone], className)}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className={title ? "mt-1" : undefined}>{children}</div> : null}
    </div>
  );
}
