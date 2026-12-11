import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { getPost, getPosts } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { absoluteUrl, formatDate, safeJsonLd } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const posts = await getPosts();
    return posts.map((post) => ({ slug: post.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };

  return {
    title: post.title,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      type: "article",
      url: absoluteUrl(`/blog/${post.slug}`),
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    image: post.cover_image ? [post.cover_image] : undefined,
    datePublished: post.published_at,
    author: { "@type": "Organization", name: "Snacking Spider Hobbies" },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
  };

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <nav className="text-sm text-warmgray">
        <Link href="/blog" className="hover:text-terracotta">
          ← Build log
        </Link>
      </nav>

      <h1 className="mt-4 text-4xl sm:text-5xl">{post.title}</h1>
      {post.published_at ? (
        <p className="mt-3 text-warmgray">{formatDate(post.published_at)}</p>
      ) : null}

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-card border border-ink/10 bg-cream-light">
        <Image
          src={post.cover_image ?? "/placeholders/photo.svg"}
          alt={post.title}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover"
        />
      </div>

      <div
        className="prose-warm mt-10"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
    </Container>
  );
}
