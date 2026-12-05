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
} from "@/lib/item-repository";

const RepositoryContext = createContext<ItemRepository | null>(null);

function storage() {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function RepositoryProvider({ children }: { children: ReactNode }) {
  const [repository] = useState(() => createItemRepository(storage()));
  return (
    <RepositoryContext.Provider value={repository}>
      {children}
    </RepositoryContext.Provider>
  );
}

export function useRepository() {
  const repository = useContext(RepositoryContext);
  if (!repository) throw new Error("The library repository is unavailable.");
  return repository;
}

export function useLibrary() {
  const repository = useRepository();
  const library = useSyncExternalStore(
    repository.subscribe,
    repository.getSnapshot,
    repository.getServerSnapshot,
  );
  return { library, repository };
}
