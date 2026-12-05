import { FALLBACK_COPY } from "@/lib/library-copy";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { PRODUCT, ROUTES } from "@/lib/constants";

export function Fallback({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="grid w-full max-w-form-width justify-items-start gap-4 rounded-xl border border-border bg-surface p-8 shadow-card">
        <p className="text-label font-semibold text-link uppercase">
          {PRODUCT.name}
        </p>
        <h1 className="text-heading font-semibold">{title}</h1>
        <p className="text-secondary">{description}</p>
        <div className="flex flex-wrap gap-3">
          {action}
          <Button asChild variant={action ? "secondary" : "primary"}>
            <Link href={ROUTES.app}>{FALLBACK_COPY.back}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
