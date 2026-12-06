"use client";

import { LIBRARY_COPY } from "@/lib/library-copy";
import { useState } from "react";
import { ITEM_REGISTRY } from "@/domain/registry";
import { LABELS, PRODUCT, ROUTES } from "@/lib/constants";
import { FilterChips, type TypeFilter } from "./filter-chips";
import { AddItemButton, LibraryFrame } from "./library-frame";
import { LibraryGrid } from "./library-grid";
import { EmptyState, PageHeader } from "./page-parts";
import { useLibrary } from "./repository-provider";
import { SearchInput } from "./search-input";
import { useOpenSearch } from "./search-provider";

export type HomeView = "favorites" | "recent";

export function Home({ view }: { view?: HomeView }) {
  const { library } = useLibrary();
  const [filter, setFilter] = useState<TypeFilter>("all");
  const openSearch = useOpenSearch();
  const items = library.items.filter(
    (item) => filter === "all" || item.type === filter,
  );
  const favorites = items.filter((item) => item.favorite);
  const recent = items
    .filter((item) => view === "recent" || !item.favorite)
    .sort((a, b) => b.usedAt.localeCompare(a.usedAt));
  const showFavorites = view !== "recent" && favorites.length > 0;
  const showRecent = view !== "favorites" && recent.length > 0;
  const title =
    view === "favorites"
      ? LABELS.favorites
      : view === "recent"
        ? LABELS.recent
        : PRODUCT.tagline;

  return (
    <LibraryFrame view={view}>
      <div className="grid gap-4 sm:gap-6">
        <PageHeader
          title={title}
          eyebrow={LIBRARY_COPY.eyebrow}
          hideMobileEyebrow
          action={
            <div className="hidden lg:block">
              <AddItemButton />
            </div>
          }
        />
        <div className="grid min-w-0 gap-4 sm:gap-3">
          <SearchInput onOpen={openSearch} />
          <FilterChips
            value={filter}
            onChange={setFilter}
            className="max-w-68 sm:max-w-none"
          />
        </div>
        {showFavorites && (
          <LibraryGrid
            title={view ? LIBRARY_COPY.savedItems : LABELS.favorites}
            items={favorites}
            viewAll={view ? undefined : ROUTES.favorites}
          />
        )}
        {showRecent && (
          <LibraryGrid
            title={view ? LIBRARY_COPY.recentItems : LABELS.recent}
            items={recent}
            viewAll={view ? undefined : ROUTES.recent}
          />
        )}
        {!showFavorites && !showRecent && (
          <EmptyState
            title={
              filter === "all"
                ? view === "favorites"
                  ? "No favorites yet"
                  : view === "recent"
                    ? "No recent items yet"
                    : LIBRARY_COPY.emptyTitle
                : LIBRARY_COPY.filteredTitle
            }
            description={
              filter === "all"
                ? view === "favorites"
                  ? "Save an item to add it to your favorites."
                  : LIBRARY_COPY.emptyDescription
                : LIBRARY_COPY.filteredDescription
            }
            action={filter === "all"}
            icon={filter === "all" ? undefined : ITEM_REGISTRY[filter].icon}
          />
        )}
      </div>
    </LibraryFrame>
  );
}
