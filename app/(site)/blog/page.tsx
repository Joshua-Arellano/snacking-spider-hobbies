import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { getPosts } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Build log",
  description:
    "Studio notes, process posts and behind-the-scenes from Snacking Spider Hobbies.",
};

export const revalidate = 300;

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <Container className="py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-4xl">Build log</h1>
        <p className="mt-3 text-lg text-mauve">
          Notes from the studio — what I&apos;m making, what I&apos;m learning
          and what went wrong this week.
        </p>
      </header>

      {posts.length === 0 ? (
        <EmptyState title="No posts yet" className="mt-10" />
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/blog/${post.slug}`} className="group block rounded-[1.5rem] border border-rose/15 bg-shell p-2 transition duration-300 hover:-translate-y-0.5 hover:border-rose/30 hover:shadow-[0_24px_45px_-38px_rgb(74_52_59_/_0.6)]">
                <span className="relative block aspect-[16/10] overflow-hidden rounded-[1.1rem] bg-petal/25">
                  <Image
                    src={post.cover_image ?? "/placeholders/photo.svg"}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                {post.published_at ? (
                  <Badge tone="neutral" className="ml-1 mt-3">
                    {formatDate(post.published_at)}
                  </Badge>
                ) : null}
                <h2 className="mt-2 text-xl group-hover:text-rose">
                  {post.title}
                </h2>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
