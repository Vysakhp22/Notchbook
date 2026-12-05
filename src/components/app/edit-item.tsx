"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { ROUTES } from "@/lib/constants";
import { ItemForm } from "./item-form";
import { useLibrary } from "./repository-provider";

const subscribe = () => () => {};

export function EditItem({ id }: { id: string }) {
  const { library } = useLibrary();
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const item = library.items.find((entry) => entry.id === id);

  if (item) return <ItemForm key={item.id} item={item} />;

  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="grid w-full max-w-form-width justify-items-start gap-4 rounded-xl border border-border bg-surface p-8">
        {ready ? (
          <>
            <h1 className="text-heading font-semibold">Item not found</h1>
            <p className="text-secondary">
              This item is unavailable in your demo library.
            </p>
            <Button asChild>
              <Link href={ROUTES.app}>Back to your library</Link>
            </Button>
          </>
        ) : (
          <>
            <span className="sr-only" role="status">
              Loading item
            </span>
            <Skeleton className="h-10 w-56 max-w-full" />
          </>
        )}
      </div>
    </main>
  );
}
