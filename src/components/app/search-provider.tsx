"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { notify } from "@/lib/notify";
import { ROUTES } from "@/lib/constants";
import { useRepository } from "./repository-provider";

const SearchDialog = dynamic(() =>
  import("./search-dialog").then((module) => module.SearchDialog),
);
const SearchContext = createContext<{
  show: () => void;
  guard: (canLeave: () => boolean) => () => void;
} | null>(null);

export function useOpenSearch() {
  const open = useContext(SearchContext);
  if (!open) throw new Error("Library search is unavailable.");
  return open.show;
}

export function useSearchNavigationGuard() {
  const context = useContext(SearchContext);
  if (!context) throw new Error("Library navigation is unavailable.");
  return context.guard;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const canLeave = useRef<(() => boolean) | null>(null);
  const guard = useCallback((check: () => boolean) => {
    canLeave.current = check;
    return () => {
      if (canLeave.current === check) canLeave.current = null;
    };
  }, []);
  const router = useRouter();
  const pathname = usePathname();
  const repository = useRepository();

  const show = useCallback(() => {
    if (open) return;
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setOpen(true);
  }, [open]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.key.toLowerCase() === "k" &&
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [show]);

  function selectItem(id: string) {
    const next = ROUTES.edit(id);
    if (next !== pathname && canLeave.current && !canLeave.current()) return;
    if (pathname !== next) trigger.current = null;
    setOpen(false);
    void repository
      .markUsed(id)
      .catch((error: unknown) =>
        notify.error("Could not update recently used items.", error),
      );
    router.push(next);
  }

  return (
    <SearchContext.Provider value={{ show, guard }}>
      {children}
      {open && (
        <SearchDialog
          onClose={() => setOpen(false)}
          onSelect={selectItem}
          restoreFocus={() => trigger.current?.focus()}
        />
      )}
    </SearchContext.Provider>
  );
}
