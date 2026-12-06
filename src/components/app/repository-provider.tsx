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

const RepositoryContext = createContext<{
  repository: ItemRepository;
  signedIn: boolean;
} | null>(null);

function storage() {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function RepositoryProvider({
  children,
  accountId,
}: {
  children: ReactNode;
  accountId?: string;
}) {
  const [repository] = useState(() =>
    createItemRepository(storage(), accountId),
  );
  return (
    <RepositoryContext.Provider
      value={{ repository, signedIn: Boolean(accountId) }}
    >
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
  return useRepositoryContext().repository;
}

export function useLibrary() {
  const { repository, signedIn } = useRepositoryContext();
  const library = useSyncExternalStore(
    repository.subscribe,
    repository.getSnapshot,
    repository.getServerSnapshot,
  );
  return { library, repository, signedIn };
}
