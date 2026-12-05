import Link from "next/link";
import { PRODUCT, ROUTES } from "@/lib/constants";

export function Logo({
  href = ROUTES.landing,
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className="inline-flex w-fit items-center gap-3 text-section font-semibold"
    >
      {!compact && (
        <span
          aria-hidden="true"
          className="grid size-8 place-content-center rounded-sm bg-primary font-mono text-primary-foreground"
        >
          &gt;
        </span>
      )}
      {PRODUCT.name}
    </Link>
  );
}
