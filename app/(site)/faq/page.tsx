import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { getFaqs } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ",
  description:
    "Answers about commissions, shipping, returns, patterns and working with Snacking Spider Hobbies.",
};

export const revalidate = 300;

export default async function FaqPage() {
  const faqs = await getFaqs();

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <header>
        <h1 className="text-4xl">Frequently asked questions</h1>
        <p className="mt-3 text-lg text-warmgray">
          Everything I get asked most often. Still stuck?{" "}
          <a
            href="/contact"
            className="text-terracotta underline underline-offset-2"
          >
            Send me a message
          </a>
          .
        </p>
      </header>

      {faqs.length === 0 ? (
        <EmptyState title="No questions yet" className="mt-10" />
      ) : (
        <div className="mt-10 divide-y divide-ink/10 rounded-card border border-ink/10 bg-cream-light">
          {faqs.map((faq) => (
            <details key={faq.id} className="group px-5 py-4">
              <summary className="cursor-pointer list-none font-medium">
                <span className="flex items-center justify-between gap-4">
                  {faq.question}
                  <span aria-hidden className="text-terracotta group-open:hidden">
                    +
                  </span>
                  <span aria-hidden className="hidden text-terracotta group-open:inline">
                    −
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-warmgray">{faq.answer}</p>
            </details>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <ButtonLink href="/commissions" variant="accent">
          Start a commission
        </ButtonLink>
      </div>
    </Container>
  );
}
