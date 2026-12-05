"use client";

import { Command } from "cmdk";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { getItemExcerpt } from "@/domain/item-details";
import { ITEM_REGISTRY } from "@/domain/registry";
import type { Item } from "@/domain/schemas";
import { LABELS } from "@/lib/constants";
import { FilterChips, type TypeFilter } from "./filter-chips";
import { useLibrary } from "./repository-provider";
import { KeyboardHint, searchBoxStyle } from "./search-input";

type SearchDialogProps = {
  onClose: () => void;
  onSelect: (id: string) => void;
  restoreFocus: () => void;
};

export function SearchDialog({
  onClose,
  onSelect,
  restoreFocus,
}: SearchDialogProps) {
  const { repository, library } = useLibrary();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TypeFilter>("all");
  const [results, setResults] = useState<readonly Item[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    repository
      .search({ query, type: filter === "all" ? undefined : filter })
      .then((items) => {
        if (current) {
          setResults(items);
        }
      })
      .catch(() => {
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [repository, library.items, query, filter]);

  function selectFilter(next: TypeFilter) {
    setFilter(next);
    input.current?.focus();
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent
        className="top-1/2 left-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-command-width -translate-x-1/2 -translate-y-1/2 overflow-auto p-4 sm:p-6"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          input.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus();
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <DialogTitle className="text-section font-semibold">
            {LABELS.search}
          </DialogTitle>
          <KeyboardHint>Ctrl + K</KeyboardHint>
        </div>
        <DialogDescription className="sr-only">
          Find saved items by title, text, or tag. Use the arrow keys to move
          between results.
        </DialogDescription>
        <Command
          label={LABELS.search}
          shouldFilter={false}
          className="grid min-w-0 gap-4"
        >
          <div className={searchBoxStyle}>
            <Search aria-hidden="true" className="size-4 shrink-0 text-link" />
            <Command.Input
              ref={input}
              value={query}
              onValueChange={setQuery}
              placeholder={LABELS.savedSearch}
              className="w-full min-w-0 rounded-sm bg-transparent py-2 text-foreground outline-none placeholder:text-secondary focus-visible:outline-none"
            />
            <KeyboardHint />
          </div>
          <div
            onKeyDown={(event) => {
              if (event.target instanceof HTMLButtonElement)
                event.stopPropagation();
            }}
          >
            <FilterChips value={filter} onChange={selectFilter} />
          </div>
          <Command.List label="Search results" className="grid min-w-0 gap-1">
            {failed && (
              <p role="status" className="py-4 text-danger">
                Search could not load. Close and reopen it to retry.
              </p>
            )}
            {!failed && results === null && (
              <p role="status" className="py-4 text-secondary">
                Searching...
              </p>
            )}
            {!failed && results?.length === 0 && (
              <p role="status" className="py-6 text-secondary">
                No results. Try another search or item type.
              </p>
            )}
            {results?.map((item) => (
              <Command.Item
                key={item.id}
                value={item.id}
                onSelect={() => onSelect(item.id)}
                className="flex min-h-15 cursor-pointer items-center justify-between gap-2 rounded-md border border-transparent px-4 py-2 data-[selected=true]:border-ring data-[selected=true]:bg-accent-soft"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.title}</p>
                  <p className="truncate font-mono text-code text-secondary">
                    {getItemExcerpt(item)}
                  </p>
                </div>
                <span className="text-label font-semibold text-link uppercase">
                  {ITEM_REGISTRY[item.type].label}
                </span>
              </Command.Item>
            ))}
          </Command.List>
        </Command>
        <div className="mt-4 flex justify-between gap-2 text-small text-muted">
          <span>↑ ↓ Navigate · Enter Open</span>
          <DialogClose className="rounded-sm text-link hover:underline">
            Esc Close
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
