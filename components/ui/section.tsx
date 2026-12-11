import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Section({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("py-14 sm:py-16", className)}>{children}</section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow ? (
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-rose">
          <span aria-hidden className="h-px w-8 bg-rose/40" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-2 text-3xl sm:text-4xl">{title}</h2>
      {description ? (
        <p className="mt-3 max-w-xl text-mauve">{description}</p>
      ) : null}
    </div>
  );
}
