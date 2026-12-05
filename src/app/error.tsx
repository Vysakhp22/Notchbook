"use client";

import { Fallback } from "@/components/app/fallback";
import { Button } from "@/components/ui/button";

export default function RouteError({ reset }: { reset: () => void }) {
  return (
    <Fallback
      title="Something went wrong"
      description="Try loading the page again or return to your library."
      action={<Button onClick={reset}>Try again</Button>}
    />
  );
}
