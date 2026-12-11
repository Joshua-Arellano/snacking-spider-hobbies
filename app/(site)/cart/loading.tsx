import { Container } from "@/components/ui/container";

export default function Loading() {
  return (
    <Container className="py-12 sm:py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your cart…</span>
      <div className="h-10 w-48 animate-pulse rounded-xl bg-rose/10" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-card bg-rose/5" />
          <div className="h-32 animate-pulse rounded-card bg-rose/5" />
        </div>
        <div className="h-64 animate-pulse rounded-card bg-rose/5" />
      </div>
    </Container>
  );
}
