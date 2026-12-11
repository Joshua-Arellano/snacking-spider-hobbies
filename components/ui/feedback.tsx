import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-dashed border-rose/25 bg-shell px-6 py-12 text-center",
        className,
      )}
    >
      <h2 className="font-serif text-2xl">{title}</h2>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-mauve">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
