import type { SupabaseClient } from "@supabase/supabase-js";
import {
  itemDraftSchema,
  collectionSchema,
  collectionAssignmentSchema,
  type Collection,
  type Item,
  type ItemDraft,
} from "@/domain/schemas";
import type { ItemType } from "@/domain/registry";
import { LIMITS } from "./constants";
import { tagId } from "@/domain/item-details";
import { checkDatabase, type loadLibrary, toItem } from "./library-data";

type SearchOptions = { query: string; type?: ItemType; limit?: number };
export type ItemSnapshot = Awaited<ReturnType<typeof loadLibrary>>;
type Listener = () => void;

export interface ItemRepository {
  subscribe(listener: Listener): () => void;
  getSnapshot(): ItemSnapshot;
  getServerSnapshot(): ItemSnapshot;
  search(options: SearchOptions): Promise<readonly Item[]>;
  save(draft: ItemDraft, id?: string): Promise<Item>;
  moveToCollection(id: string, collectionId: string): Promise<void>;
  toggleFavorite(id: string): Promise<boolean>;
  markUsed(id: string): Promise<void>;
  remove(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  saveCollection(name: string, id?: string): Promise<Collection>;
  removeCollection(id: string): Promise<() => Promise<void>>;
}

export function selectUnsortedItems({ items }: ItemSnapshot) {
  return items.filter((item) => !item.collectionId);
}

export function createItemRepository(
  getClient: () => SupabaseClient,
  initial: ItemSnapshot,
  ownerId: string,
): ItemRepository {
  const listeners = new Set<Listener>();
  const removed = new Map<string, Item>();
  const favoritesInFlight = new Set<string>();
  const movesInFlight = new Set<string>();
  let snapshot = initial;

  function publish(next: ItemSnapshot) {
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function replace(item: Item) {
    publish({
      ...snapshot,
      items: snapshot.items.map((previous) =>
        previous.id === item.id ? item : previous,
      ),
    });
  }

  function publishCollection(collection: Collection) {
    const collections = [
      ...snapshot.collections.filter((entry) => entry.id !== collection.id),
      collection,
    ].sort((a, b) => a.name.localeCompare(b.name));
    publish({ ...snapshot, collections });
  }

  function publishItems(items: readonly Item[]) {
    const names = new Map<string, string>();
    for (const item of items) {
      for (const name of item.tags) {
        const id = tagId(name);
        const existing = names.get(id);
        if (!existing || name.localeCompare(existing) < 0) names.set(id, name);
      }
    }
    const tags = [...names.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([id, name]) => ({ id, name }));
    publish({ ...snapshot, items: [...items], tags });
  }

  async function update(
    id: string,
    changes: Record<string, boolean | string | null>,
  ) {
    const { error } = await getClient()
      .from("items")
      .update(changes)
      .eq("id", id)
      .eq("owner_id", ownerId)
      .select("id")
      .single();
    checkDatabase(error);
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initial,
    async search({ query, type, limit = LIMITS.searchResults }) {
      const { data, error } = await getClient().rpc("find_library_items", {
        term: query,
        item_type: type ?? null,
        result_limit: limit,
      });
      checkDatabase(error);
      return ((data as unknown[] | null) ?? []).map(toItem);
    },
    async save(draft, id) {
      const valid = itemDraftSchema.parse(draft);
      const value = {
        title: valid.title,
        description: valid.description,
        collection_id: valid.collectionId || null,
        type: valid.type,
        content: "content" in valid ? valid.content : null,
        language: "language" in valid ? valid.language : null,
        url: valid.type === "link" ? valid.url : null,
        status: valid.type === "skill" ? valid.status : null,
      };
      const { data, error } = await getClient()
        .rpc("save_library_item", {
          item_key: id ?? null,
          payload: value,
          tag_names: valid.tags,
        })
        .single();
      checkDatabase(error);
      const item = toItem(data);
      publishItems([
        item,
        ...snapshot.items.filter((entry) => entry.id !== item.id),
      ]);
      return item;
    },
    async moveToCollection(id, collectionId) {
      const target = collectionAssignmentSchema.parse(collectionId);
      const previous = snapshot.items.find((item) => item.id === id);
      if (
        !previous ||
        movesInFlight.has(id) ||
        (target && !snapshot.collections.some((entry) => entry.id === target))
      ) {
        throw new Error("Cannot move this item.");
      }
      if (target === previous.collectionId) return;
      movesInFlight.add(id);
      const updatedAt = new Date().toISOString();
      replace({ ...previous, collectionId: target, updatedAt });
      try {
        await update(id, {
          collection_id: target || null,
          updated_at: updatedAt,
        });
      } catch (error) {
        const current = snapshot.items.find((item) => item.id === id);
        if (current?.updatedAt === updatedAt) {
          const original = snapshot.collections.find(
            (entry) => entry.id === previous.collectionId,
          );
          replace({
            ...current,
            collectionId: original?.id ?? "",
            updatedAt: previous.updatedAt,
          });
        }
        throw error;
      } finally {
        movesInFlight.delete(id);
      }
    },
    async toggleFavorite(id) {
      const previous = snapshot.items.find((item) => item.id === id);
      if (!previous || favoritesInFlight.has(id))
        return previous?.favorite ?? false;
      favoritesInFlight.add(id);
      replace({ ...previous, favorite: !previous.favorite });
      try {
        await update(id, { favorite: !previous.favorite });
        return !previous.favorite;
      } catch (error) {
        const current = snapshot.items.find((item) => item.id === id);
        if (current) replace({ ...current, favorite: previous.favorite });
        throw error;
      } finally {
        favoritesInFlight.delete(id);
      }
    },
    async markUsed(id) {
      const now = new Date().toISOString();
      await update(id, { used_at: now });
      const current = snapshot.items.find((entry) => entry.id === id);
      if (current) replace({ ...current, usedAt: now });
    },
    async remove(id) {
      const item = snapshot.items.find((entry) => entry.id === id);
      await update(id, { deleted_at: new Date().toISOString() });
      if (item) removed.set(id, item);
      publishItems(snapshot.items.filter((entry) => entry.id !== id));
    },
    async restore(id) {
      const item = removed.get(id);
      if (!item)
        throw new Error("This item is no longer available to restore.");
      await update(id, { deleted_at: null });
      removed.delete(id);
      publishItems([
        item,
        ...snapshot.items.filter((entry) => entry.id !== id),
      ]);
    },
    async saveCollection(name, id) {
      const value = collectionSchema.shape.name.parse(name);
      if (
        snapshot.collections.some(
          (entry) =>
            entry.id !== id && entry.name.toLowerCase() === value.toLowerCase(),
        )
      ) {
        throw Object.assign(new Error("Duplicate collection name."), {
          code: "23505",
        });
      }
      const table = getClient().from("collections");
      const query = id
        ? table.update({ name: value }).eq("id", id).eq("owner_id", ownerId)
        : table.insert({ name: value });
      const { data, error } = await query.select("id, name").single();
      checkDatabase(error);
      const collection = collectionSchema.parse(data);
      publishCollection(collection);
      return collection;
    },
    async removeCollection(id) {
      const { data, error } = await getClient()
        .from("collections")
        .delete()
        .eq("owner_id", ownerId)
        .eq("id", id)
        .select("id, name")
        .single();
      checkDatabase(error);
      const collection = collectionSchema.parse(data);
      const affected = snapshot.items.filter(
        (item) => item.collectionId === id,
      );
      publish({
        ...snapshot,
        collections: snapshot.collections.filter((entry) => entry.id !== id),
        items: snapshot.items.map((item) =>
          item.collectionId === id ? { ...item, collectionId: "" } : item,
        ),
      });
      return async () => {
        const client = getClient();
        const { error } = await client
          .from("collections")
          .insert({ ...collection, owner_id: ownerId });
        checkDatabase(error);
        publishCollection(collection);

        // Restore items that have not moved elsewhere since the deletion.
        for (const item of affected) {
          // The library uses millisecond timestamps, while Postgres keeps microseconds.
          const nextMillisecond = new Date(
            Date.parse(item.updatedAt) + 1,
          ).toISOString();
          const { data, error } = await client
            .from("items")
            .update({ collection_id: id })
            .eq("owner_id", ownerId)
            .eq("id", item.id)
            .gte("updated_at", item.updatedAt)
            .lt("updated_at", nextMillisecond)
            .is("collection_id", null)
            .select("id")
            .maybeSingle();
          checkDatabase(error);
          const current = snapshot.items.find((entry) => entry.id === item.id);
          if (data && current && !current.collectionId) {
            replace({ ...current, collectionId: id });
          }
        }
      };
    },
  };
}
