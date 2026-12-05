import { BookOpen, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LABELS, ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export function PageHeader({
  title,
  eyebrow,
  hideMobileEyebrow = false,
  description,
  action,
}: {
  title: string;
  eyebrow?: string;
  hideMobileEyebrow?: boolean;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex min-w-0 flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && (
          <p
            className={cn(
              "mb-1 text-label font-semibold text-link uppercase",
              hideMobileEyebrow && "hidden lg:block",
            )}
          >
            {eyebrow}
          </p>
        )}
        <h1 className="text-section font-semibold wrap-anywhere md:text-heading">
          {title}
        </h1>
        {description && <p className="mt-1 text-secondary">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function EmptyState({
  title,
  description,
  action = false,
  icon: Icon = BookOpen,
}: {
  title: string;
  description: string;
  action?: boolean;
  icon?: LucideIcon;
}) {
  return (
    <div className="grid justify-items-center gap-3 rounded-lg border border-border bg-surface p-8 text-center sm:p-12">
      <Icon className="size-6 text-link" aria-hidden="true" />
      <h2 className="text-section font-semibold">{title}</h2>
      <p className="text-secondary">{description}</p>
      {action && (
        <Button asChild>
          <Link prefetch={false} href={ROUTES.newItem}>
            {LABELS.add}
          </Link>
        </Button>
      )}
    </div>
  );
}
