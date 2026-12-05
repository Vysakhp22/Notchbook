"use client";

import { FALLBACK_COPY } from "@/lib/library-copy";
import { Fallback } from "@/components/app/fallback";
import { Button } from "@/components/ui/button";

export default function RouteError({ reset }: { reset: () => void }) {
  return (
    <Fallback
      title={FALLBACK_COPY.errorTitle}
      description={FALLBACK_COPY.errorDescription}
      action={<Button onClick={reset}>{FALLBACK_COPY.retry}</Button>}
    />
  );
}
