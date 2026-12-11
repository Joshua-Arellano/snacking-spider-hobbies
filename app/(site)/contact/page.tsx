import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact",
  description:
    "Get in touch about commissions, wholesale, patterns or anything else.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <Container className="max-w-2xl py-12 sm:py-16">
      <header>
        <h1 className="text-4xl">Contact</h1>
        <p className="mt-3 text-lg text-warmgray">
          Questions about a commission, an order or a pattern? Send me a note
          and I&apos;ll reply as soon as I can — usually within a couple of
          days.
        </p>
      </header>

      <p className="mt-6 text-warmgray">
        Prefer email?{" "}
        <a
          href={`mailto:${settings.contact_email}`}
          className="text-terracotta underline underline-offset-2"
        >
          {settings.contact_email}
        </a>
      </p>

      <div className="mt-8">
        <ContactForm />
      </div>
    </Container>
  );
}
