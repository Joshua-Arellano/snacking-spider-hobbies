import type { Metadata } from "next";
import { CommissionWizard } from "@/components/commissions/commission-wizard";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";

export const metadata: Metadata = {
  alternates: { canonical: "/commissions" },
  title: "Commissions",
  description:
    "Commission a custom crochet piece — amigurumi, wearables, home decor and patterns, made just for you.",
};

const processSteps = [
  {
    title: "Tell me your idea",
    body: "Fill in the form. Photos, sketches and vague vibes all welcome.",
  },
  {
    title: "I send a quote",
    body: "You'll get a price, a timeline and any questions I have.",
  },
  {
    title: "I make it",
    body: "Once accepted, I add you to my queue and send progress photos.",
  },
  {
    title: "It arrives",
    body: "Finished pieces ship within the United States, carefully packed.",
  },
];

export default function CommissionsPage() {
  return (
    <>
      <Container className="py-12 sm:py-16">
        <header className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl">Commissions</h1>
          <p className="mt-4 text-lg text-warmgray">
            The best part of my job. Bring me a character, a colour palette or a
            half-formed idea and I&apos;ll crochet it into something soft and
            real.
          </p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <CommissionWizard />

          <aside className="space-y-6">
            <div className="rounded-card border border-ink/10 bg-cream-light p-6">
              <h2 className="font-serif text-xl">How it works</h2>
              <ol className="mt-4 space-y-4">
                {processSteps.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mustard text-sm font-semibold text-ink">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium">{step.title}</p>
                      <p className="text-sm text-warmgray">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-card border border-ink/10 bg-cream-light p-6">
              <h2 className="font-serif text-xl">Good to know</h2>
              <ul className="mt-3 space-y-2 text-sm text-warmgray">
                <li>• Quotes are free and there&apos;s no obligation.</li>
                <li>• A deposit secures your slot in the queue.</li>
                <li>• I ship within the United States only, for now.</li>
                <li>• Complex pieces can take 6–8 weeks.</li>
              </ul>
              <ButtonLink href="/faq" variant="outline" size="sm" className="mt-4">
                Read the FAQ
              </ButtonLink>
            </div>
          </aside>
        </div>
      </Container>

      <Section className="border-t border-ink/10 bg-cream-light">
        <Container>
          <SectionHeading
            eyebrow="Not sure yet?"
            title="See what I've made before"
            description="Browse case studies and the gallery for a sense of what's possible."
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/portfolio">View the portfolio</ButtonLink>
            <ButtonLink href="/gallery" variant="outline">
              Open the gallery
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
