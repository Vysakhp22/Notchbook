"use client";

import { LIBRARY_COPY } from "@/lib/library-copy";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ROUTES } from "@/lib/constants";
import { selectUnsortedItems } from "@/lib/item-repository";
import { AddItemButton } from "./add-item-button";
import { Logo } from "./branding";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import { useLibrary } from "./repository-provider";
import { useOpenSearch } from "./search-provider";
import { Sidebar } from "./sidebar";

export function LibraryFrame({
  children,
  view,
}: {
  children: ReactNode;
  view?: string;
}) {
  const path = usePathname();
  const { library } = useLibrary();
  const openSearch = useOpenSearch();
  const collectionCounts = new Map<string, number>();
  for (const { collectionId } of library.items) {
    if (collectionId)
      collectionCounts.set(
        collectionId,
        (collectionCounts.get(collectionId) ?? 0) + 1,
      );
  }
  const nav = {
    signedIn: true,
    path,
    view,
    collections: library.collections,
    tags: library.tags,
    collectionCounts,
    unsortedCount: selectUnsortedItems(library).length,
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[var(--spacing-sidebar-width)_minmax(0,1fr)]">
      <a
        href="#library"
        className="sr-only focus:not-sr-only focus:fixed focus:z-30 focus:m-3 focus:rounded-sm focus:bg-surface focus:p-3"
      >
        {LIBRARY_COPY.skip}
      </a>
      <div className="hidden border-r border-border bg-sidebar lg:block">
        <div className="sticky top-0 h-dvh">
          <Sidebar {...nav} />
        </div>
      </div>
      <div className="min-w-0">
        <div className="mx-auto max-w-content-width px-6 py-6 lg:px-12 lg:pt-10">
          <header className="mb-4 flex min-w-0 items-center justify-between gap-3 lg:hidden">
            <Logo href={ROUTES.app} compact />
            <div className="flex items-center gap-2">
              <MobileNavDrawer {...nav} />
              <AddItemButton compact />
            </div>
          </header>
          <main id="library" tabIndex={-1} className="min-w-0">
            {children}
          </main>
          <nav
            aria-label={LIBRARY_COPY.mobileNavigation}
            className="mt-4 flex min-h-12 items-center justify-between rounded-lg border border-border bg-surface px-4 text-small sm:px-6 lg:hidden"
          >
            <Link
              aria-current={path === ROUTES.app && !view ? "page" : undefined}
              href={ROUTES.app}
              className="rounded-sm py-3 text-secondary aria-[current=page]:text-link"
            >
              {LIBRARY_COPY.home}
            </Link>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={openSearch}
              className="rounded-sm py-3 text-secondary hover:text-foreground"
            >
              {LIBRARY_COPY.search}
            </button>
            <Link
              aria-current={view === "favorites" ? "page" : undefined}
              href={ROUTES.favorites}
              className="rounded-sm py-3 text-secondary aria-[current=page]:text-link"
            >
              {LIBRARY_COPY.saved}
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}
