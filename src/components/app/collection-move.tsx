"use client";

import { Check, ChevronRight, Ellipsis } from "lucide-react";
import { DropdownMenu as Menu } from "radix-ui";
import { Button } from "@/components/ui/button";
import type { Collection, Item } from "@/domain/schemas";
import type { ItemRepository } from "@/lib/item-repository";
import { COLLECTION_COPY } from "@/lib/library-copy";
import { notify } from "@/lib/notify";

const menuPanel =
  "z-30 grid max-h-[var(--radix-dropdown-menu-content-available-height)] w-56 max-w-[calc(100vw-2rem)] gap-1 overflow-y-auto rounded-md border border-border bg-surface p-1 text-small shadow-card";
const menuItem =
  "flex min-h-8 min-w-0 cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1 text-foreground outline-offset-0 data-highlighted:bg-raised";

export async function moveItem(
  repository: ItemRepository,
  id: string,
  destination: Collection | null,
) {
  try {
    await repository.moveToCollection(id, destination?.id ?? "");
    notify.success(
      COLLECTION_COPY.moved(destination?.name ?? COLLECTION_COPY.unsorted),
    );
    return true;
  } catch (error) {
    notify.error(COLLECTION_COPY.moveError, error);
    return false;
  }
}

export function CollectionMove({
  item,
  collections,
  onMove,
  cardMenu = false,
  disabled,
}: {
  item: Item;
  collections: readonly Collection[];
  onMove: (destination: Collection | null) => void;
  cardMenu?: boolean;
  disabled?: boolean;
}) {
  const options = [null, ...collections];
  const choices = (
    <Menu.RadioGroup
      aria-label={COLLECTION_COPY.move}
      value={item.collectionId}
      onValueChange={(id) => {
        if (id !== item.collectionId) {
          onMove(collections.find((entry) => entry.id === id) ?? null);
        }
      }}
    >
      {options.map((collection) => (
        <Menu.RadioItem
          key={collection?.id ?? ""}
          value={collection?.id ?? ""}
          className={menuItem}
        >
          <span className="min-w-0 wrap-anywhere">
            {collection?.name ?? COLLECTION_COPY.none}
          </span>
          <Menu.ItemIndicator>
            <Check className="size-4 shrink-0" aria-hidden="true" />
          </Menu.ItemIndicator>
        </Menu.RadioItem>
      ))}
    </Menu.RadioGroup>
  );

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        {cardMenu ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={COLLECTION_COPY.itemMenu(item.title)}
            disabled={disabled}
          >
            <Ellipsis className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button variant="secondary" size="compact" disabled={disabled}>
            {COLLECTION_COPY.move}
          </Button>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={4} className={menuPanel}>
          {cardMenu ? (
            <Menu.Sub>
              <Menu.SubTrigger className={menuItem}>
                {COLLECTION_COPY.move}
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              </Menu.SubTrigger>
              <Menu.Portal>
                <Menu.SubContent sideOffset={4} className={menuPanel}>
                  {choices}
                </Menu.SubContent>
              </Menu.Portal>
            </Menu.Sub>
          ) : (
            choices
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
