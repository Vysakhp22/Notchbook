"use client";

import Link from "next/link";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Item } from "@/domain/schemas";
import { LABELS, ROUTES } from "@/lib/constants";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/fields";
import { useRepository } from "./repository-provider";

const SearchContext = createContext<(() => void) | null>(null);

export function useOpenSearch() {
  const open = useContext(SearchContext);
  if (!open) throw new Error("Library search is unavailable.");
  return open;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<readonly Item[]>([]);
  const trigger = useRef<HTMLElement | null>(null);
  const repository = useRepository();

  useEffect(() => {
    if (!open) return;
    let current = true;
    void repository.search({ query }).then((items) => {
      if (current) setResults(items);
    });
    return () => {
      current = false;
    };
  }, [open, query, repository]);

  function show() {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setQuery("");
    setOpen(true);
  }

  return (
    <SearchContext.Provider value={show}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-command-width -translate-x-1/2 -translate-y-1/2"
          onCloseAutoFocus={(event) => {
            if (trigger.current?.isConnected) {
              event.preventDefault();
              trigger.current.focus();
            }
          }}
        >
          <DialogTitle className="text-section font-semibold">
            {LABELS.search}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Search your library by name or content.
          </DialogDescription>
          <Input
            className="my-4"
            aria-label={LABELS.search}
            placeholder={LABELS.savedSearch}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ul>
            {results.map((item) => (
              <li key={item.id}>
                <Link
                  className="block rounded-md px-3 py-2 hover:bg-raised"
                  prefetch={false}
                  href={ROUTES.edit(item.id)}
                  onClick={() => setOpen(false)}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </SearchContext.Provider>
  );
}
