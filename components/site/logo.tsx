import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

export function Logo({
  className,
  name = site.name,
}: {
  className?: string;
  name?: string;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label={`${name} — home`}
    >
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-petal ring-1 ring-rose/20">
        <Image
          src="/brand/spider-mark.png"
          alt=""
          width={40}
          height={40}
          className="size-10 object-cover"
        />
      </span>
      <span className="whitespace-nowrap font-serif text-base leading-tight sm:text-xl">
        {name}
      </span>
    </Link>
  );
}
