import { z } from "@/lib/validation";
import { collections, items, tags } from "@/data/fixtures";
import { getItemExcerpt, tagId } from "@/domain/item-details";
import { ITEM_REGISTRY, type ItemType } from "@/domain/registry";
import {
  itemDraftSchema,
  itemSchema,
  type Collection,
  type Item,
  type ItemDraft,
  type Tag,
} from "@/domain/schemas";
import { LIMITS } from "./constants";

type SearchOptions = { query: string; type?: ItemType; limit?: number };
type ItemSnapshot = {
  items: readonly Item[];
  collections: readonly Collection[];
  tags: readonly Tag[];
};
type Listener = () => void;

export interface ItemRepository {
  subscribe(listener: Listener): () => void;
  getSnapshot(): ItemSnapshot;
  getServerSnapshot(): ItemSnapshot;
  search(options: SearchOptions): Promise<readonly Item[]>;
  save(draft: ItemDraft, id?: string): Promise<Item>;
  toggleFavorite(id: string): Promise<void>;
  markUsed(id: string): Promise<void>;
}

export const STORAGE_KEY = "notchbook:v1:items";
const storageSchema = z.array(itemSchema);
const initialSnapshot = withItems(items);

function withItems(current: readonly Item[]): ItemSnapshot {
  const known = new Map(tags.map((tag) => [tag.id, tag]));
  for (const item of current) {
    for (const name of item.tags) {
      const id = tagId(name);
      if (!known.has(id)) known.set(id, { id, name });
    }
  }
  return { items: current, collections, tags: [...known.values()] };
}

function readStorage(
  storageKey: string,
  storage?: Storage,
  payload?: string | null,
) {
  try {
    const json = payload === undefined ? storage?.getItem(storageKey) : payload;
    if (!json) return undefined;
    const result = storageSchema.safeParse(JSON.parse(json));
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

export function createItemRepository(
  storage?: Storage,
  accountId?: string,
): ItemRepository {
  const storageKey = accountId ? `${STORAGE_KEY}:${accountId}` : STORAGE_KEY;
  const listeners = new Set<Listener>();
  let snapshot = withItems(readStorage(storageKey, storage) ?? items);

  function publish(next: readonly Item[]) {
    snapshot = withItems(next);
    for (const listener of listeners) listener();
  }

  function latest() {
    return readStorage(storageKey, storage) ?? snapshot.items;
  }

  function persist(next: readonly Item[]) {
    try {
      storage?.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep demo edits available in memory when local storage is unavailable.
      storage = undefined;
    }
    publish(next);
  }

  function sync(event: StorageEvent) {
    if (
      event.storageArea === storage &&
      (event.key === storageKey || event.key === null)
    ) {
      publish(readStorage(storageKey, storage, event.newValue) ?? items);
    }
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (storage && listeners.size === 1)
        window.addEventListener("storage", sync);
      return () => {
        listeners.delete(listener);
        if (!listeners.size && typeof window !== "undefined")
          window.removeEventListener("storage", sync);
      };
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initialSnapshot,
    async search({ query, type, limit = LIMITS.searchResults }) {
      const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
      return snapshot.items
        .filter((item) => {
          if (type && item.type !== type) return false;
          const value = [
            item.title,
            item.description,
            getItemExcerpt(item),
            getItemQualifierForSearch(item),
            ITEM_REGISTRY[item.type].label,
            ...item.tags,
          ]
            .join(" ")
            .toLowerCase();
          return terms.every((term) => value.includes(term));
        })
        .slice(0, limit);
    },
    async save(draft, id) {
      const valid = itemDraftSchema.parse(draft);
      const current = latest();
      const previous = id ? current.find((item) => item.id === id) : undefined;
      if (id && !previous) throw new Error("This item is no longer available.");
      const now = new Date().toISOString();
      const item = itemSchema.parse({
        ...valid,
        id: previous?.id ?? crypto.randomUUID(),
        favorite: previous?.favorite ?? false,
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
        usedAt: now,
      });
      persist(
        previous
          ? current.map((entry) => (entry.id === item.id ? item : entry))
          : [item, ...current],
      );
      return item;
    },
    async toggleFavorite(id) {
      persist(
        latest().map((item) =>
          item.id === id ? { ...item, favorite: !item.favorite } : item,
        ),
      );
    },
    async markUsed(id) {
      const now = new Date().toISOString();
      persist(
        latest().map((item) =>
          item.id === id ? { ...item, usedAt: now } : item,
        ),
      );
    },
  };
}

function getItemQualifierForSearch(item: Item) {
  if (item.type === "snippet") return item.language;
  if (item.type === "link") return item.url;
  return "";
}
