"use client";

import { useHydrated } from "@/hooks/use-hydrated";
import { LIBRARY_COPY } from "@/lib/library-copy";
import { useState } from "react";
import { tagId } from "@/domain/item-details";
import { AddItemButton, LibraryFrame } from "./library-frame";
import { LibraryGrid } from "./library-grid";
import { EmptyState, PageHeader } from "./page-parts";
import { FilterChips, type TypeFilter } from "./filter-chips";
import { SearchInput } from "./search-input";
import { useLibrary } from "./repository-provider";
import { useOpenSearch } from "./search-provider";

export function ScopedLibrary({
  id,
  scope,
}: {
  id: string;
  scope: "collection" | "tag";
}) {
  const [filter, setFilter] = useState<TypeFilter>("all");
  const { library } = useLibrary();
  const mounted = useHydrated();
  const openSearch = useOpenSearch();
  const isTag = scope === "tag";
  const entry = (isTag ? library.tags : library.collections).find(
    (value) => value.id === id,
  );
  const items = library.items.filter(
    (item) =>
      (filter === "all" || item.type === filter) &&
      (isTag
        ? item.tags.some((name) => tagId(name) === id)
        : item.collectionId === id),
  );

  return (
    <LibraryFrame>
      <div className="grid gap-4 sm:gap-6">
        <PageHeader
          title={
            entry?.name ??
            (mounted
              ? isTag
                ? LIBRARY_COPY.tagMissing
                : LIBRARY_COPY.collectionMissing
              : LIBRARY_COPY.libraryTitle)
          }
          eyebrow={isTag ? LIBRARY_COPY.tag : LIBRARY_COPY.collection}
          action={
            <div className="hidden lg:block">
              <AddItemButton />
            </div>
          }
        />
        <div className="grid min-w-0 gap-3">
          <SearchInput onOpen={openSearch} />
          <FilterChips value={filter} onChange={setFilter} />
        </div>
        {items.length > 0 ? (
          <LibraryGrid title={LIBRARY_COPY.savedItems} items={items} />
        ) : (
          mounted && (
            <EmptyState
              title={
                entry ? LIBRARY_COPY.scopeEmpty : LIBRARY_COPY.scopeMissing
              }
              description={
                entry
                  ? LIBRARY_COPY.scopeEmptyDescription
                  : LIBRARY_COPY.scopeMissingDescription
              }
              action={Boolean(entry)}
            />
          )
        )}
      </div>
    </LibraryFrame>
  );
}
