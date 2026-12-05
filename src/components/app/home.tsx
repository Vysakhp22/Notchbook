"use client";

import { useState } from "react";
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
          eyebrow="Your library"
          hideMobileEyebrow
          action={
            <div className="hidden lg:block">
              <AddItemButton />
            </div>
          }
        />
        <div className="grid min-w-0 gap-3">
          <SearchInput onOpen={openSearch} />
          <FilterChips
            value={filter}
            onChange={setFilter}
            className="max-w-68 sm:max-w-none"
          />
        </div>
        {showFavorites && (
          <LibraryGrid
            title={view ? "Saved items" : LABELS.favorites}
            items={favorites}
            viewAll={view ? undefined : ROUTES.favorites}
            preview={!view && filter === "all"}
          />
        )}
        {showRecent && (
          <LibraryGrid
            title={view ? "Recent items" : LABELS.recent}
            items={recent}
            viewAll={view ? undefined : ROUTES.recent}
            preview={!view && filter === "all"}
          />
        )}
        {!showFavorites && !showRecent && (
          <EmptyState
            title={
              filter === "all"
                ? "Nothing saved here yet"
                : "No items of this type"
            }
            description={
              filter === "all"
                ? "Add an item to start building your library."
                : "Choose another type to see your saved items."
            }
            action={filter === "all"}
          />
        )}
      </div>
    </LibraryFrame>
  );
}
