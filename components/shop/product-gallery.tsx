"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductImage } from "@/lib/shopify/types";

export function ProductGallery({
  images,
  title,
}: {
  images: ProductImage[];
  title: string;
}) {
  const [selected, setSelected] = useState(0);
  const active = images[selected];

  if (images.length === 0) {
    return (
      <div className="relative aspect-square overflow-hidden rounded-card border border-ink/10 bg-cream-light">
        <Image
          src="/placeholders/square.svg"
          alt={title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-card border border-ink/10 bg-cream-light">
        <Image
          key={active!.url}
          src={active!.url}
          alt={active!.altText ?? title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {images.map((image, index) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`View image ${index + 1} of ${images.length}`}
              aria-pressed={index === selected}
              className={
                index === selected
                  ? "relative size-16 overflow-hidden rounded-lg border-2 border-terracotta"
                  : "relative size-16 overflow-hidden rounded-lg border border-ink/10 opacity-70 hover:opacity-100"
              }
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
