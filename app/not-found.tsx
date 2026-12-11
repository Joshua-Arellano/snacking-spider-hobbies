import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <main id="main">
      <Container className="flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-20 text-center">
        <p className="font-serif text-6xl text-terracotta">404</p>
        <h1 className="mt-4 text-3xl">Page not found</h1>
        <p className="mt-3 text-warmgray">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">Back home</ButtonLink>
          <ButtonLink href="/shop" variant="outline">
            Browse the shop
          </ButtonLink>
        </div>
      </Container>
    </main>
  );
}
