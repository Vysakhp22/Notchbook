"use client";

import { LANDING_COPY } from "@/lib/marketing-copy";
import { useEffect, useState } from "react";
import { KeyboardHint } from "@/components/app/search-input";
import { Input } from "@/components/ui/fields";
import { ITEM_REGISTRY } from "@/domain/registry";
import type { Item } from "@/domain/schemas";
import { createItemRepository } from "@/lib/item-repository";
import { cn } from "@/lib/utils";

const previewLimit = 2;

export function ProductPreview() {
  const [repository] = useState(() => createItemRepository());
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<readonly Item[]>(() =>
    repository
      .getSnapshot()
      .items.filter((item) => item.type === "command" || item.type === "note")
      .slice(0, previewLimit),
  );
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!searching) return;
    let current = true;
    void repository.search({ query, limit: previewLimit }).then((items) => {
      if (current) setResults(items);
    });
    return () => {
      current = false;
    };
  }, [query, repository, searching]);

  return (
    <section
      aria-label={LANDING_COPY.preview}
      className="grid min-h-80 min-w-0 content-start gap-4 rounded-xl border border-ring bg-surface p-5 shadow-focus sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor="preview-query"
          className="text-label font-semibold text-link uppercase"
        >
          Your library
        </label>
        <KeyboardHint>Ctrl + K</KeyboardHint>
      </div>
      <Input
        id="preview-query"
        type="search"
        placeholder={LANDING_COPY.previewPlaceholder}
        value={query}
        className="border-ring"
        onChange={(event) => {
          setSearching(true);
          setQuery(event.target.value);
        }}
      />
      {results.length ? (
        <ul aria-label={LANDING_COPY.previewResults} className="grid gap-4">
          {results.map((item, index) => (
            <li
              key={item.id}
              className={cn(
                "flex min-h-15 flex-wrap items-center justify-between gap-x-3 rounded-md bg-raised px-4 py-3",
                index === 0 && "bg-accent-soft",
              )}
            >
              <span className="min-w-0 font-medium wrap-anywhere">
                {item.title}
              </span>
              <span className="text-label font-semibold text-link uppercase">
                {ITEM_REGISTRY[item.type].label}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="text-secondary">
          {LANDING_COPY.previewEmpty}
        </p>
      )}
    </section>
  );
}
