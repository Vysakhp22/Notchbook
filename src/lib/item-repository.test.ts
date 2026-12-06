import { describe, expect, it, vi } from "vitest";
import { getLinkPreview } from "@/domain/item-details";
import { ITEM_REGISTRY, ITEM_TYPES } from "@/domain/registry";
import { httpUrlSchema, itemDraftSchema, itemSchema } from "@/domain/schemas";
import { items } from "@/data/fixtures";
import { createItemRepository, STORAGE_KEY } from "./item-repository";

describe("item domain", () => {
  it("describes every item type and validates the fixtures", () => {
    expect(Object.keys(ITEM_REGISTRY)).toEqual([...ITEM_TYPES]);
    for (const item of items)
      expect(itemSchema.safeParse(item).success).toBe(true);
    expect(
      itemDraftSchema.safeParse({ ...items[0], title: "   " }).success,
    ).toBe(false);
  });

  it("accepts HTTP(S) links and generates previews without fetching them", () => {
    for (const value of [
      "javascript:alert(1)",
      "file:///tmp/private",
      "data:text/plain,test",
      "//example.org",
    ]) {
      expect(httpUrlSchema.safeParse(value).success).toBe(false);
    }
    expect(httpUrlSchema.parse("http://example.org")).toBe(
      "http://example.org/",
    );
    expect(getLinkPreview("https://github.com/vercel/next.js")).toMatchObject({
      title: "vercel/next.js",
      kind: "GitHub repository",
    });
    expect(
      getLinkPreview("https://github.com.example.org/we/should"),
    ).toMatchObject({ kind: "Website" });
  });
});

describe("in-memory item repository", () => {
  it("can search across types and fields", async () => {
    const repo = createItemRepository();
    expect(await repo.search({ query: "DOCKER restart" })).toMatchObject([
      { id: "restart-api" },
    ]);
    expect(await repo.search({ query: "github", type: "note" })).toEqual([]);
    expect(await repo.search({ query: "", limit: 2 })).toHaveLength(2);
  });

  it("validates and persists saves and favorites and publishes updates", async () => {
    localStorage.clear();
    const repo = createItemRepository(localStorage);
    const listener = vi.fn();
    const unsubscribe = repo.subscribe(listener);
    const created = await repo.save({
      type: "note",
      title: "Deployment",
      content: "Keep this",
      description: "",
      collectionId: "",
      tags: ["preview"],
    });
    await repo.toggleFavorite(created.id);
    expect(listener).toHaveBeenCalledTimes(2);
    const restored = createItemRepository(localStorage);
    expect(restored.getSnapshot().items[0]).toMatchObject({
      id: created.id,
      favorite: true,
    });
    expect(restored.getSnapshot().tags).toContainEqual({
      id: "preview",
      name: "preview",
    });
    await expect(
      repo.save({ ...created, title: "" }, created.id),
    ).rejects.toThrow();
    localStorage.setItem(STORAGE_KEY, "invalid JSON");
    expect(createItemRepository(localStorage).getSnapshot().items).toEqual(
      items,
    );
    unsubscribe();
    localStorage.clear();
  });

  it("retains metadata when editing and rejects an unknown ID", async () => {
    const repo = createItemRepository();
    const source = items[0];
    const edited = await repo.save({ ...source, title: "Edited" }, source.id);
    expect(edited).toMatchObject({
      id: source.id,
      favorite: true,
      createdAt: source.createdAt,
    });
    expect(repo.getSnapshot().items).toHaveLength(items.length);
    await expect(repo.save(edited, "missing")).rejects.toThrow(
      "no longer available",
    );
  });
});

it("keeps authenticated browser data separate from other accounts and the demo", async () => {
  const store = window.localStorage;
  store.clear();
  const first = createItemRepository(store, "account-one");
  const second = createItemRepository(store, "account-two");
  const target = first.getSnapshot().items[0];

  await first.toggleFavorite(target.id);

  expect(
    createItemRepository(store, "account-one").getSnapshot().items[0].favorite,
  ).toBe(!target.favorite);
  expect(second.getSnapshot().items[0].favorite).toBe(target.favorite);
  expect(createItemRepository(store).getSnapshot().items[0].favorite).toBe(
    target.favorite,
  );
  store.clear();
});
