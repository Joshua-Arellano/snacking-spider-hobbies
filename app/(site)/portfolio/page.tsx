import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { getPortfolioProjects } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/portfolio" },
  title: "Portfolio",
  description:
    "Commission case studies and behind-the-scenes notes from the studio.",
};

export const revalidate = 300;

export default async function PortfolioPage() {
  const projects = await getPortfolioProjects();

  return (
    <Container className="py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-4xl">Portfolio</h1>
        <p className="mt-3 text-lg text-warmgray">
          A closer look at recent commissions and builds — the brief, the
          process and the finished piece.
        </p>
      </header>

      {projects.length === 0 ? (
        <EmptyState
          title="No case studies yet"
          description="Check back soon — I'm writing up recent commissions."
          className="mt-10"
        />
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2">
          {projects.map((project) => (
            <li key={project.id}>
              <Link href={`/portfolio/${project.slug}`} className="group block">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-card border border-ink/10 bg-cream-light">
                  <Image
                    src={project.cover_image ?? "/placeholders/photo.svg"}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                <h2 className="mt-4 text-2xl group-hover:text-terracotta">
                  {project.title}
                </h2>
                <p className="mt-2 text-warmgray">{project.summary}</p>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <Badge key={tag} tone="neutral">
                      {tag}
                    </Badge>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
