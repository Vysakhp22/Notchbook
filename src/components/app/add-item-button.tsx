import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LABELS, ROUTES } from "@/lib/constants";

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
        <Plus className="size-4" aria-hidden="true" />
        <span className={compact ? "sr-only" : undefined}>{LABELS.add}</span>
      </Link>
    </Button>
  );
}
