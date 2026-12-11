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
        <p className="mt-3 text-lg text-mauve">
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
              <Link href={`/portfolio/${project.slug}`} className="group block rounded-[1.5rem] border border-rose/15 bg-shell p-2 transition duration-300 hover:-translate-y-0.5 hover:border-rose/30 hover:shadow-[0_24px_45px_-38px_rgb(74_52_59_/_0.6)]">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.1rem] bg-petal/25">
                  <Image
                    src={project.cover_image ?? "/placeholders/photo.svg"}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                <h2 className="mt-4 text-2xl group-hover:text-rose">
                  {project.title}
                </h2>
                <p className="mt-2 px-1 text-mauve">{project.summary}</p>
                <span className="mt-3 flex flex-wrap gap-1.5 px-1 pb-1">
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
