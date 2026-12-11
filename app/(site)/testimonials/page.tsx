import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/testimonials" },
  title: "Testimonials",
  description: "Kind words from people who've bought or commissioned crochet.",
};

export const revalidate = 300;

export default async function TestimonialsPage() {
  const testimonials = await getTestimonials();

  return (
    <Container className="py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-4xl">Kind words</h1>
        <p className="mt-3 text-lg text-warmgray">
          The best part of this job is making people happy.
        </p>
      </header>

      {testimonials.length === 0 ? (
        <EmptyState
          title="No kind words yet"
          className="mt-10"
          description="Testimonials appear here once customers send them in."
        />
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
          <li
            key={testimonial.id}
            className="flex flex-col rounded-card border border-ink/10 bg-cream-light p-6"
          >
            <blockquote className="flex-1 font-serif text-lg leading-relaxed">
              “{testimonial.quote}”
            </blockquote>
            <div className="mt-4 flex items-center gap-3">
              {testimonial.avatar_url ? (
                <Image
                  src={testimonial.avatar_url}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-10 items-center justify-center rounded-full bg-mustard/40 font-semibold text-ink">
                  {testimonial.author.charAt(0)}
                </span>
              )}
              <span className="text-sm font-medium text-warmgray">
                {testimonial.author}
              </span>
            </div>
          </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
