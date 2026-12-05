"use client";

import Link from "next/link";
import type { Item } from "@/domain/schemas";
import { LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ItemCard } from "./item-card";
import { useRepository } from "./repository-provider";

export function LibraryGrid({
  items,
  title,
  viewAll,
  preview = false,
}: {
  items: readonly Item[];
  title: string;
  viewAll?: string;
  preview?: boolean;
}) {
  const repository = useRepository();

  return (
    <section aria-label={title} className="grid gap-2 sm:gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-body font-medium sm:text-section sm:font-semibold">
          {title}
        </h2>
        {viewAll && (
          <Link
            href={viewAll}
            aria-label={`${LABELS.viewAll} ${title.toLowerCase()}`}
            className="hidden rounded-sm py-1 text-small text-link hover:underline sm:inline"
          >
            {LABELS.viewAll}
          </Link>
        )}
      </div>
      <ul className="grid min-w-0 gap-x-4 gap-y-3 sm:grid-cols-2 lg:pr-10">
        {items.map((item, index) => (
          <li
            key={item.id}
            className={cn("min-w-0", preview && index > 0 && "hidden sm:block")}
          >
            <ItemCard
              item={item}
              onFavorite={(id) => {
                void repository.toggleFavorite(id);
              }}
              onUse={(id) => {
                void repository.markUsed(id);
              }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
