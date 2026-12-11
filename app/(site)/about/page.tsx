import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";
import { getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "The maker behind Snacking Spider Hobbies — one person, one hook, and a lot of yarn.",
};

export const revalidate = 300;

const values = [
  {
    title: "Made slowly",
    body: "Every piece is crocheted by hand, stitch by stitch. No factories, no shortcuts.",
  },
  {
    title: "Made to last",
    body: "I choose durable yarns and reinforce the bits that get hugged the hardest.",
  },
  {
    title: "Made for you",
    body: "Commissions are collaborations. Your idea, my hands, something new in the world.",
  },
];

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl sm:text-5xl">Hi, I&apos;m the spider.</h1>
          <p className="mt-5 text-lg text-warmgray">
            {settings.title} is a one-person crochet studio. I make amigurumi,
            wearables, home decor and patterns — and I take on custom
            commissions because that&apos;s where the best ideas come from.
          </p>
          <p className="mt-4 text-warmgray">
            What started as a way to keep my hands busy turned into a small
            business built on repeat customers and word of mouth. I like the
            quiet part: choosing colours, counting stitches, watching something
            flat become something round and alive.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/commissions" variant="accent">
              Commission something
            </ButtonLink>
            <ButtonLink href="/portfolio" variant="outline">
              See my work
            </ButtonLink>
          </div>
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-card border border-ink/10 bg-cream-light">
          <Image
            src="/placeholders/portrait.svg"
            alt="Portrait of the maker (placeholder)"
            fill
            sizes="(max-width: 1024px) 100vw, 400px"
            className="object-cover"
          />
        </div>
      </Container>

      <Section className="border-t border-ink/10 bg-cream-light">
        <Container>
          <SectionHeading
            eyebrow="How I work"
            title="Three promises"
            description="The rules I keep, even when nobody's watching."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {values.map((value) => (
              <div
                key={value.title}
                className="rounded-card border border-ink/10 bg-cream p-6"
              >
                <h3 className="font-serif text-xl">{value.title}</h3>
                <p className="mt-2 text-warmgray">{value.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-2xl text-center">
          <h2 className="text-3xl">Say hello</h2>
          <p className="mt-3 text-warmgray">
            Questions, wholesale, or just want to talk yarn? Email me at{" "}
            <a
              href={`mailto:${settings.contact_email}`}
              className="text-terracotta underline underline-offset-2"
            >
              {settings.contact_email}
            </a>{" "}
            or use the contact form.
          </p>
          <ButtonLink href="/contact" className="mt-6">
            Contact me
          </ButtonLink>
        </Container>
      </Section>
    </>
  );
}
