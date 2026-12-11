import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { Container } from "@/components/ui/container";
import { getGalleryItems } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/gallery" },
  title: "Gallery",
  description: "A filterable gallery of finished crochet pieces.",
};

export const revalidate = 300;

export default async function GalleryPage() {
  const items = await getGalleryItems();

  return (
    <Container className="py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-4xl">Gallery</h1>
        <p className="mt-3 text-lg text-warmgray">
          Every piece I finish ends up here. Filter by tag, then open any image
          for a closer look.
        </p>
      </header>
      <div className="mt-10">
        <GalleryGrid items={items} />
      </div>
    </Container>
  );
}
