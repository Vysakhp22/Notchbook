"use client";

import Link from "next/link";
import type { Item } from "@/domain/schemas";
import { LABELS } from "@/lib/constants";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/fields";
import { notify } from "@/lib/notify";
import { ItemCard } from "./item-card";
import { moveItem } from "./collection-move";
import { useLibrary } from "./repository-provider";

const pageSize = 24;

export function LibraryGrid({
  items,
  title,
  viewAll,
}: {
  items: readonly Item[];
  title: string;
  viewAll?: string;
}) {
  const { library, repository } = useLibrary();
  const [count, setCount] = useState(pageSize);
  const [sort, setSort] = useState<"recent" | "title">("recent");
  const ordered = [...items].sort((left, right) =>
    sort === "title"
      ? left.title.localeCompare(right.title)
      : right.usedAt.localeCompare(left.usedAt),
  );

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
            className="rounded-sm py-1 text-small text-link hover:underline"
          >
            {LABELS.viewAll}
          </Link>
        )}
      </div>
      {items.length > 1 && (
        <Select
          aria-label={`Sort ${title.toLowerCase()}`}
          className="w-auto justify-self-end"
          value={sort}
          onChange={(event) =>
            setSort(event.target.value === "title" ? "title" : "recent")
          }
        >
          <option value="recent">Recent</option>
          <option value="title">A to Z</option>
        </Select>
      )}
      <ul className="grid min-w-0 gap-x-4 gap-y-3 sm:grid-cols-2 lg:pr-10">
        {ordered.slice(0, count).map((item) => (
          <li key={item.id} className="min-w-0">
            <ItemCard
              item={item}
              collections={library.collections}
              onMove={(destination) =>
                void moveItem(repository, item.id, destination)
              }
              onFavorite={async (id) => {
                try {
                  const favorite = await repository.toggleFavorite(id);
                  notify.success(
                    favorite
                      ? "Added to favorites."
                      : "Removed from favorites.",
                  );
                } catch (error) {
                  notify.error(
                    "Could not update your favorites. Try again.",
                    error,
                  );
                }
              }}
              onUse={(id) => {
                void repository
                  .markUsed(id)
                  .catch((error: unknown) =>
                    notify.error(
                      "Could not update recently used items.",
                      error,
                    ),
                  );
              }}
            />
          </li>
        ))}
      </ul>
      {count < ordered.length && (
        <Button
          type="button"
          variant="secondary"
          onClick={() => setCount(count + pageSize)}
        >
          Load more
        </Button>
      )}
    </section>
  );
}
