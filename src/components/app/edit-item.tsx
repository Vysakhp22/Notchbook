"use client";

import { Skeleton } from "@/components/ui/display";
import { useHydrated } from "@/hooks/use-hydrated";
import { FALLBACK_COPY } from "@/lib/library-copy";
import { Fallback } from "./fallback";
import { ItemForm } from "./item-form";
import { useLibrary } from "./repository-provider";

export function EditItem({ id }: { id: string }) {
  const { library } = useLibrary();
  const ready = useHydrated();
  const item = library.items.find((entry) => entry.id === id);

  if (item) return <ItemForm key={item.id} item={item} />;
  if (ready)
    return (
      <Fallback
        title={FALLBACK_COPY.itemMissing}
        description={FALLBACK_COPY.unavailableItem}
      />
    );

  return (
    <main className="grid min-h-dvh place-items-center p-6" aria-busy="true">
      <span className="sr-only" role="status">
        {FALLBACK_COPY.itemLoading}
      </span>
      <Skeleton className="h-10 w-56 max-w-full" />
    </main>
  );
}
