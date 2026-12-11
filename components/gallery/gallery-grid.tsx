"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { GalleryItem } from "@/lib/content/types";

export function GalleryGrid({
  items,
  filterable = true,
}: {
  items: GalleryItem[];
  filterable?: boolean;
}) {
  const [tag, setTag] = useState("All");
  const [openItem, setOpenItem] = useState<GalleryItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const tags = useMemo(() => {
    const all = new Set<string>();
    for (const item of items) {
      for (const value of item.tags) all.add(value);
    }
    return ["All", ...Array.from(all).sort()];
  }, [items]);

  const visible = items.filter(
    (item) => tag === "All" || item.tags.includes(tag),
  );

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (openItem && !element.open) element.showModal();
    if (!openItem && element.open) element.close();
  }, [openItem]);

  return (
    <div>
      {filterable && tags.length > 2 ? (
        <div
          role="group"
          aria-labelledby="gallery-filter-label"
          className="mb-6 flex flex-wrap gap-2"
        >
          <span id="gallery-filter-label" className="sr-only">
            Filter by tag
          </span>
          {tags.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={tag === value}
              onClick={() => setTag(value)}
              className={
                tag === value
                  ? "rounded-pill bg-terracotta px-4 py-1.5 text-sm font-medium text-cream"
                  : "rounded-pill bg-ink/5 px-4 py-1.5 text-sm text-warmgray hover:bg-ink/10 hover:text-ink"
              }
            >
              {value}
            </button>
          ))}
        </div>
      ) : null}

      {visible.length === 0 ? (
        <p className="rounded-card border border-dashed border-ink/20 bg-cream-light px-6 py-12 text-center text-warmgray">
          {filterable && tag !== "All"
            ? `Nothing tagged “${tag}” yet.`
            : "No pieces yet. Check back soon."}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setOpenItem(item)}
                className="group block w-full text-left"
              >
                <span className="relative block aspect-square overflow-hidden rounded-card border border-ink/10 bg-cream-light">
                  <Image
                    src={item.image_url}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes="(max-width: 1023px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-2 block text-sm font-medium group-hover:text-terracotta">
                  {item.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="gallery-dialog-title"
        onClose={() => setOpenItem(null)}
        onClick={(event) => {
          if (event.target === dialog.current) setOpenItem(null);
        }}
        className="m-auto w-[min(92vw,56rem)] rounded-card border border-ink/10 bg-cream p-0 backdrop:bg-ink/60"
      >
        {openItem ? (
          <div>
            <div className="relative aspect-[4/3] bg-ink/5">
              <Image
                src={openItem.image_url}
                alt=""
                fill
                sizes="92vw"
                className="object-contain"
              />
            </div>
            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <h2 id="gallery-dialog-title" className="font-serif text-2xl">
                  {openItem.title}
                </h2>
                {openItem.description ? (
                  <p className="mt-1 text-sm text-warmgray">
                    {openItem.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setOpenItem(null)}
                className="rounded-pill border border-ink/20 px-4 py-2 text-sm font-medium hover:bg-ink/5"
              >
                Close
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
