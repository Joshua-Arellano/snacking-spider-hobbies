"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  return (
    <Container className="flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-20 text-center">
      <p className="font-serif text-6xl text-terracotta">Oops</p>
      <h1 className="mt-4 text-3xl">Something came undone</h1>
      <p className="mt-3 text-warmgray">
        An unexpected error occurred. You can try again — if it keeps happening,
        please let me know.
      </p>
      {error.digest ? (
        <p className="mt-2 text-xs text-warmgray">Reference: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" onClick={() => router.push("/")}>
          Back home
        </Button>
      </div>
    </Container>
  );
}
