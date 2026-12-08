"use client";

import Link from "next/link";
import { getItemExcerpt, getItemQualifier } from "@/domain/item-details";
import { ITEM_REGISTRY, STATUS_LABELS } from "@/domain/registry";
import type { Collection, Item, SkillStatus } from "@/domain/schemas";
import { LIBRARY_COPY } from "@/lib/library-copy";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CopyButton, FavoriteButton } from "./item-actions";
import { CollectionMove } from "./collection-move";
import { Badge } from "@/components/ui/display";

type ItemCardProps = {
  item: Item;
  onFavorite: (id: string) => Promise<void>;
  onUse?: (id: string) => void;
  collections?: readonly Collection[];
  onMove?: (destination: Collection | null) => void;
};

export function StatusBadge({ status }: { status: SkillStatus }) {
  return (
    <span
      className={cn(
        "text-small",
        status === "done" ? "text-success" : "text-link",
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const updateDate = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function CardDetails({ item, onUse }: Pick<ItemCardProps, "item" | "onUse">) {
  const recordedUse = () => onUse?.(item.id);
  const copy = (value: string, label?: string) => (
    <CopyButton value={value} label={label} onCopy={recordedUse} />
  );
  const layout = ITEM_REGISTRY[item.type].layout;

  if (layout === "code" && "content" in item) {
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 sm:flex-nowrap sm:rounded-sm sm:bg-raised sm:px-3 sm:py-2.5">
          <code className="min-w-full rounded-sm bg-raised p-2 font-mono text-code wrap-anywhere sm:min-w-0 sm:bg-transparent sm:p-0">
            {item.content}
          </code>
          {copy(item.content)}
        </div>
        {item.description && (
          <p className="hidden text-small text-secondary sm:line-clamp-2">
            {item.description}
          </p>
        )}
      </>
    );
  }

  if (layout === "link" && item.type === "link") {
    return (
      <>
        {item.description && (
          <p className="line-clamp-2 text-secondary">{item.description}</p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <a
            className="min-w-0 font-mono text-code wrap-anywhere text-link hover:underline"
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={recordedUse}
          >
            {getItemExcerpt(item)}
          </a>
          {copy(item.url, LIBRARY_COPY.copyUrl)}
        </div>
      </>
    );
  }

  if (layout === "skill" && item.type === "skill") {
    return (
      <>
        {item.description && (
          <p className="line-clamp-2 text-secondary">{item.description}</p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <StatusBadge status={item.status} />
          <Link
            className="min-h-6 text-small/6 text-link hover:underline"
            prefetch={false}
            href={ROUTES.edit(item.id)}
            onClick={recordedUse}
          >
            {LIBRARY_COPY.openSkill}
          </Link>
        </div>
      </>
    );
  }

  if (item.type === "note") {
    return (
      <>
        <p className="line-clamp-2 text-secondary leading-5">{item.content}</p>
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <time dateTime={item.updatedAt} className="text-small text-muted">
            {LIBRARY_COPY.updated} {updateDate.format(new Date(item.updatedAt))}
          </time>
          {copy(item.content, LIBRARY_COPY.copyText)}
        </div>
      </>
    );
  }

  return null;
}

export function ItemCard({
  item,
  onFavorite,
  onUse,
  collections = [],
  onMove,
}: ItemCardProps) {
  const definition = ITEM_REGISTRY[item.type];
  const qualifier = getItemQualifier(item);
  const collection = collections.find(({ id }) => id === item.collectionId);

  return (
    <article
      className={cn(
        "grid min-h-mobile-card-height min-w-0 content-start gap-2 rounded-lg border border-border bg-surface p-4 hover:border-ring sm:min-h-card-height sm:gap-3 sm:p-6",
        definition.layout === "note" && "sm:gap-2",
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-body font-medium wrap-anywhere sm:text-section sm:font-semibold">
            <Link
              prefetch={false}
              href={ROUTES.edit(item.id)}
              className="rounded-sm hover:underline"
              onClick={() => onUse?.(item.id)}
            >
              {item.title}
            </Link>
          </h3>
          <p className="hidden text-label text-muted uppercase sm:block">
            {definition.label}
            {qualifier && ` · ${qualifier}`}
          </p>
        </div>
        <div className="flex items-center gap-2 self-center">
          <span className="text-label font-semibold text-link uppercase sm:hidden">
            {definition.label}
          </span>
          <FavoriteButton
            title={item.title}
            favorite={item.favorite}
            onToggle={() => onFavorite(item.id)}
          />
          {onMove && (
            <CollectionMove
              item={item}
              collections={collections}
              onMove={onMove}
              cardMenu
            />
          )}
        </div>
      </div>
      {collection && (
        <Badge className="w-fit max-w-full px-2 py-0.5 wrap-anywhere">
          {collection.name}
        </Badge>
      )}
      <CardDetails item={item} onUse={onUse} />
    </article>
  );
}
