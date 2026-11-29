"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main id="main" className="flex flex-1 items-center">
      <Container className="py-24">
        <h1 className="text-5xl sm:text-6xl">Something went wrong</h1>
        <p className="mt-5 max-w-lg text-lg text-muted">
          The page could not load. Your cart is saved. Try again, and if it keeps happening, contact us{error.digest ? ` with the code ${error.digest}` : ""}.
        </p>
        <div className="mt-8 flex gap-3">
          <Button onClick={reset}>Try again</Button>
          <ButtonLink href="/" variant="secondary">Go home</ButtonLink>
        </div>
      </Container>
    </main>
  );
}
