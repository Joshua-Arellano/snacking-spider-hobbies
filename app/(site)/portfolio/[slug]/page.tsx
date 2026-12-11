import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getPortfolioProject, getPortfolioProjects } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { absoluteUrl } from "@/lib/utils";
export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const projects = await getPortfolioProjects();
    return projects.map((project) => ({ slug: project.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPortfolioProject(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/portfolio/${project.slug}` },
    openGraph: {
      title: project.title,
      description: project.summary,
      url: absoluteUrl(`/portfolio/${project.slug}`),
      images: project.cover_image ? [{ url: project.cover_image }] : undefined,
    },
  };
}

export default async function PortfolioProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getPortfolioProject(slug);
  if (!project) notFound();

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-warmgray">
        <Link href="/portfolio" className="hover:text-terracotta">
          Portfolio
        </Link>
      </nav>

      <div className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <Badge key={tag} tone="mustard">
            {tag}
          </Badge>
        ))}
      </div>

      <h1 className="mt-4 text-4xl sm:text-5xl">{project.title}</h1>
      <p className="mt-4 text-xl text-warmgray">{project.summary}</p>

      <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-card border border-ink/10 bg-cream-light">
        <Image
          src={project.cover_image ?? "/placeholders/photo.svg"}
          alt={project.title}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover"
        />
      </div>

      <div
        className="prose-warm mt-10"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(project.body) }}
      />

      <div className="mt-12 rounded-card border border-ink/10 bg-cream-light p-6 text-center">
        <h2 className="text-2xl">Want something like this?</h2>
        <p className="mt-2 text-warmgray">
          Tell me about your idea and I&apos;ll send a quote.
        </p>
        <ButtonLink href="/commissions" variant="accent" className="mt-5">
          Start a commission
        </ButtonLink>
      </div>
    </Container>
  );
}
