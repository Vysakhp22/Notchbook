import { SEARCH_COPY } from "@/lib/library-copy";
import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const searchBoxStyle =
  "flex h-14 w-full min-w-0 items-center gap-3 rounded-lg border border-ring bg-input px-4 text-body text-secondary sm:shadow-focus md:h-18 md:px-6";

export function KeyboardHint({
  children = LABELS.keyboard,
}: {
  children?: ReactNode;
}) {
  return (
    <kbd className="hidden shrink-0 rounded-sm bg-raised px-2 py-1 font-mono text-code text-muted sm:inline">
      {children}
    </kbd>
  );
}

export function SearchInput({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className={cn(searchBoxStyle, "text-start hover:bg-surface")}
    >
      <Search
        aria-hidden="true"
        className="order-last size-4 shrink-0 text-link sm:order-none"
      />
      <span className="min-w-0 flex-1 truncate text-small sm:text-body">
        <span className="hidden sm:inline">{LABELS.searchPrompt}</span>
        <span className="sm:hidden">{SEARCH_COPY.mobilePrompt}</span>
      </span>
      <KeyboardHint />
    </button>
  );
}
