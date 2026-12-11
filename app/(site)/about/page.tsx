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
          <p className="mt-5 text-lg text-mauve">
            {settings.title} is a one-person crochet studio. I make plushies,
            small creatures and custom pieces — and I take on commissions
            because that&apos;s where the best ideas come from.
          </p>
          <p className="mt-4 text-mauve">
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
        <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] border border-rose/20 bg-[#FDD6F6] p-5 shadow-[0_30px_60px_-50px_rgb(74_52_59_/_0.7)]">
          <Image
            src="/brand/logo.png"
            alt="The Snacking Spider mascot nibbling yarn"
            width={1200}
            height={888}
            sizes="(max-width: 1024px) 100vw, 400px"
            className="w-full rounded-[1.5rem]"
          />
          <p className="pt-4 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-deep">
            One maker · one hook
          </p>
        </div>
      </Container>

      <Section className="border-t border-rose/15 bg-shell">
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
                className="rounded-card border border-rose/15 bg-ivory p-6"
              >
                <h3 className="font-serif text-xl">{value.title}</h3>
                <p className="mt-2 text-mauve">{value.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-2xl text-center">
          <h2 className="text-3xl">Say hello</h2>
          <p className="mt-3 text-mauve">
            Questions, wholesale, or just want to talk yarn? Email me at{" "}
            <a
              href={`mailto:${settings.contact_email}`}
              className="text-rose underline underline-offset-2"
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
