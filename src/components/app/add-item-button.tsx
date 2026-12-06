import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LABELS, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function AddItemButton({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Button
      asChild
      size={compact ? "icon" : "default"}
      className="shadow-card motion-safe:transition-[filter,translate] motion-safe:active:translate-y-px"
    >
      <Link prefetch={false} href={ROUTES.newItem} onNavigate={onNavigate}>
        <span className="relative inline-flex items-center">
          <Plus
            className={cn(
              "size-4",
              !compact && "absolute inset-e-full top-1/2 me-2 -translate-y-1/2",
            )}
            aria-hidden="true"
          />
          <span className={compact ? "sr-only" : undefined}>{LABELS.add}</span>
        </span>
      </Link>
    </Button>
  );
}
