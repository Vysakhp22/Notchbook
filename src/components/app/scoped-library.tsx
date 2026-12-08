"use client";

import { COLLECTION_COPY, LIBRARY_COPY } from "@/lib/library-copy";
import { selectUnsortedItems } from "@/lib/item-repository";
import { CollectionDialog, DeleteCollection } from "./collection-dialog";
import { useState } from "react";
import { tagId } from "@/domain/item-details";
import { LibraryFrame } from "./library-frame";
import { LibraryGrid } from "./library-grid";
import { EmptyState, PageHeader } from "./page-parts";
import { FilterChips, type TypeFilter } from "./filter-chips";
import { SearchInput } from "./search-input";
import { useLibrary } from "./repository-provider";
import { useOpenSearch } from "./search-provider";

export function ScopedLibrary({
  id,
  scope,
}:
  | { id: string; scope: "collection" | "tag" }
  | { id?: never; scope: "unsorted" }) {
  const [filter, setFilter] = useState<TypeFilter>("all");
  const { library } = useLibrary();
  const openSearch = useOpenSearch();
  const isTag = scope === "tag";
  const isUnsorted = scope === "unsorted";
  const entry = (isTag ? library.tags : library.collections).find(
    (value) => value.id === id,
  );
  const collection = scope === "collection" ? entry : undefined;
  const scopedItems = isUnsorted
    ? selectUnsortedItems(library)
    : library.items.filter((item) =>
        isTag
          ? item.tags.some((name) => tagId(name) === id)
          : item.collectionId === id,
      );
  const items = scopedItems.filter(
    (item) => filter === "all" || item.type === filter,
  );
  const title = isUnsorted
    ? COLLECTION_COPY.unsorted
    : (entry?.name ??
      (isTag ? LIBRARY_COPY.tagMissing : LIBRARY_COPY.collectionMissing));
  const organized = isUnsorted && scopedItems.length === 0;
  const missing = !isUnsorted && !entry;

  return (
    <LibraryFrame>
      <div className="grid gap-4 sm:gap-6">
        <PageHeader
          title={title}
          eyebrow={
            isUnsorted
              ? LIBRARY_COPY.eyebrow
              : isTag
                ? LIBRARY_COPY.tag
                : LIBRARY_COPY.collection
          }
        />
        {collection && (
          <div className="flex flex-wrap gap-2">
            <CollectionDialog collection={collection} />
            <DeleteCollection collection={collection} />
          </div>
        )}
        <div className="grid min-w-0 gap-3">
          <SearchInput onOpen={openSearch} />
          <FilterChips value={filter} onChange={setFilter} />
        </div>
        {items.length > 0 ? (
          <LibraryGrid title={LIBRARY_COPY.savedItems} items={items} />
        ) : (
          <EmptyState
            title={
              organized
                ? COLLECTION_COPY.unsortedEmpty
                : missing
                  ? LIBRARY_COPY.scopeMissing
                  : LIBRARY_COPY.scopeEmpty
            }
            description={
              organized
                ? COLLECTION_COPY.unsortedDescription
                : missing
                  ? LIBRARY_COPY.scopeMissingDescription
                  : LIBRARY_COPY.scopeEmptyDescription
            }
            action={!missing && !organized}
          />
        )}
      </div>
    </LibraryFrame>
  );
}
