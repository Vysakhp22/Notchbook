"use client";

import { useState, useSyncExternalStore } from "react";
import { tagId } from "@/domain/item-details";
import { AddItemButton, LibraryFrame } from "./library-frame";
import { LibraryGrid } from "./library-grid";
import { EmptyState, PageHeader } from "./page-parts";
import { FilterChips, type TypeFilter } from "./filter-chips";
import { SearchInput } from "./search-input";
import { useLibrary } from "./repository-provider";
import { useOpenSearch } from "./search-provider";

const subscribe = () => () => {};

export function ScopedLibrary({
  id,
  scope,
}: {
  id: string;
  scope: "collection" | "tag";
}) {
  const [filter, setFilter] = useState<TypeFilter>("all");
  const { library } = useLibrary();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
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
                ? "Tag not found"
                : "Collection not found"
              : "Library")
          }
          eyebrow={isTag ? "Tag" : "Collection"}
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
          <LibraryGrid title="Saved items" items={items} />
        ) : (
          mounted && (
            <EmptyState
              title={entry ? "No matching items" : "Nothing to show here"}
              description={
                entry
                  ? "Add an item or choose another item type."
                  : "Use the library navigation to find your saved items."
              }
              action={Boolean(entry)}
            />
          )
        )}
      </div>
    </LibraryFrame>
  );
}
