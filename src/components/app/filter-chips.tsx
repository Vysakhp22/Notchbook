"use client";

import { ITEM_REGISTRY, ITEM_TYPES, type ItemType } from "@/domain/registry";
import { LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type TypeFilter = ItemType | "all";

type FilterChipsProps = {
  value: TypeFilter;
  onChange: (type: TypeFilter) => void;
  mode?: "filter" | "picker";
  className?: string;
};

export function FilterChips({
  value,
  onChange,
  mode = "filter",
  className,
}: FilterChipsProps) {
  const picker = mode === "picker";
  const options: readonly TypeFilter[] = picker
    ? ITEM_TYPES
    : ["all", ...ITEM_TYPES];

  return (
    <div
      role="group"
      aria-label={picker ? "Item type" : "Filter by item type"}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {options.map((type) => (
        <button
          key={type}
          type="button"
          aria-pressed={value === type}
          className="min-h-8 rounded-full border border-border bg-surface px-4 text-small text-secondary hover:bg-raised hover:text-foreground aria-pressed:border-ring aria-pressed:bg-accent-soft aria-pressed:text-link"
          onClick={() => onChange(type)}
        >
          {type === "all"
            ? LABELS.all
            : ITEM_REGISTRY[type][picker ? "label" : "plural"]}
        </button>
      ))}
    </div>
  );
}
