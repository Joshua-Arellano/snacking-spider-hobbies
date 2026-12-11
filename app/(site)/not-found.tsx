import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-20 text-center">
      <p className="font-serif text-6xl text-terracotta">404</p>
      <h1 className="mt-4 text-3xl">This page wandered off</h1>
      <p className="mt-3 text-warmgray">
        Like a loose strand of yarn, it&apos;s gone somewhere else. Let&apos;s
        get you back on track.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Back home</ButtonLink>
        <ButtonLink href="/shop" variant="outline">
          Browse the shop
        </ButtonLink>
      </div>
    </Container>
  );
}
