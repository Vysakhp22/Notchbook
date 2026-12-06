"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createItemRepository,
  type ItemRepository,
  type ItemSnapshot,
} from "@/lib/item-repository";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const RepositoryContext = createContext<ItemRepository | null>(null);

export function RepositoryProvider({
  children,
  initial,
  ownerId,
}: {
  children: ReactNode;
  initial: ItemSnapshot;
  ownerId: string;
}) {
  const [repository] = useState(() =>
    createItemRepository(createSupabaseBrowserClient, initial, ownerId),
  );
  return (
    <RepositoryContext.Provider value={repository}>
      {children}
    </RepositoryContext.Provider>
  );
}

function useRepositoryContext() {
  const context = useContext(RepositoryContext);
  if (!context) throw new Error("The library repository is unavailable.");
  return context;
}

export function useRepository() {
  return useRepositoryContext();
}

export function useLibrary() {
  const repository = useRepositoryContext();
  const library = useSyncExternalStore(
    repository.subscribe,
    repository.getSnapshot,
    repository.getServerSnapshot,
  );
  return { library, repository };
}
