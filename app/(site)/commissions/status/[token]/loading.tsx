import { Container } from "@/components/ui/container";

export default function Loading() {
  return (
    <Container className="max-w-3xl py-12 sm:py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your commission…</span>
      <div className="h-5 w-56 animate-pulse rounded bg-rose/10" />
      <div className="mt-4 h-10 w-72 animate-pulse rounded bg-rose/10" />
      <div className="mt-8 h-8 w-64 animate-pulse rounded-pill bg-rose/5" />
      <div className="mt-10 h-64 animate-pulse rounded-card bg-rose/5" />
    </Container>
  );
}
