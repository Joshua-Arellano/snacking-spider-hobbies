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
        <p className="text-sm font-semibold uppercase tracking-wide text-terracotta">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-1 text-3xl sm:text-4xl">{title}</h2>
      {description ? (
        <p className="mt-3 text-warmgray">{description}</p>
      ) : null}
    </div>
  );
}
