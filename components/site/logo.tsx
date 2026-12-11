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
      <Image
        src="/logo.svg"
        alt=""
        width={40}
        height={40}
        className="size-9 w-auto sm:size-10"
      />
      <span className="whitespace-nowrap font-serif text-base leading-tight sm:text-xl">
        {name}
      </span>
    </Link>
  );
}
