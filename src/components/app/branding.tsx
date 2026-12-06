import Link from "next/link";
import { PRODUCT, ROUTES } from "@/lib/constants";

export function Logo({
  href = ROUTES.landing,
  compact = false,
  onNavigate,
}: {
  href?: string;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onNavigate={onNavigate}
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
