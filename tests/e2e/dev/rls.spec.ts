import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { accountBPath, createTestClient, signInApi } from "./helpers";

test("B cannot read, edit, or delete A’s records in any library table", async ({
  browser,
  baseURL,
}) => {
  const [{ client: a, ownerId }, { client: b, ownerId: ownerB }] =
    await Promise.all([signInApi(0), signInApi(1)]);
  expect(ownerId === ownerB).toBe(false);
  const marker = `e2e-rls-${randomUUID().slice(0, 12)}`;
  const itemId = randomUUID();
  const itemBId = randomUUID();
  const collectionId = randomUUID();
  const tagId = randomUUID();
  const fixtures = [
    {
      table: "item_tags",
      key: "item_id",
      id: itemId,
      patch: { removed_at: new Date().toISOString() },
    },
    {
      table: "items",
      key: "id",
      id: itemId,
      patch: { title: marker + "-changed" },
    },
    {
      table: "tags",
      key: "id",
      id: tagId,
      patch: { name: marker + "-changed" },
    },
    {
      table: "collections",
      key: "id",
      id: collectionId,
      patch: { name: marker + "-changed" },
    },
  ] as const;

  try {
    expect(
      (
        await a
          .from("collections")
          .insert({ id: collectionId, owner_id: ownerId, name: marker })
      ).error,
    ).toBeNull();
    expect(
      (
        await a.from("items").insert({
          id: itemId,
          owner_id: ownerId,
          title: marker,
          type: "note",
          content: "Isolated test note",
          collection_id: collectionId,
        })
      ).error,
    ).toBeNull();
    expect(
      (
        await a
          .from("tags")
          .insert({ id: tagId, owner_id: ownerId, name: marker })
      ).error,
    ).toBeNull();
    expect(
      (
        await a
          .from("item_tags")
          .insert({ owner_id: ownerId, item_id: itemId, tag_id: tagId })
      ).error,
    ).toBeNull();

    for (const { table, key, id, patch } of fixtures) {
      const read = await b
        .from(table)
        .select(key)
        .eq("owner_id", ownerId)
        .eq(key, id);
      const edit = await b
        .from(table)
        .update(patch)
        .eq("owner_id", ownerId)
        .eq(key, id)
        .select(key);
      const remove = await b
        .from(table)
        .delete()
        .eq("owner_id", ownerId)
        .eq(key, id)
        .select(key);
      for (const result of [read, edit, remove]) {
        expect(result.error, table).toBeNull();
        expect(result.data?.length, table).toBe(0);
      }
      const own = await a
        .from(table)
        .select(key)
        .eq("owner_id", ownerId)
        .eq(key, id);
      expect(own.data?.length, table).toBe(1);
    }

    const moveA = await b
      .from("items")
      .update({ collection_id: null })
      .eq("id", itemId)
      .select("id");
    expect(moveA.error).toBeNull();
    expect(moveA.data).toEqual([]);
    const itemA = await a
      .from("items")
      .select("collection_id")
      .eq("id", itemId)
      .single();
    expect(itemA.error).toBeNull();
    expect(itemA.data?.collection_id).toBe(collectionId);

    const insertB = await b.from("items").insert({
      id: itemBId,
      owner_id: ownerB,
      type: "note",
      title: marker,
      content: "Account B's isolated note",
    });
    expect(insertB.error).toBeNull();
    const moveB = await b
      .from("items")
      .update({ collection_id: collectionId })
      .eq("owner_id", ownerB)
      .eq("id", itemBId);
    expect(moveB.error?.code).toBe("23503");

    const context = await browser.newContext({
      baseURL,
      storageState: accountBPath,
    });
    try {
      const page = await context.newPage();
      for (const path of [
        `/app/items/${itemId}/edit`,
        `/app/collections/${collectionId}`,
        `/app/tags/${marker}`,
      ]) {
        await page.goto(path);
        await expect(
          page.getByRole("heading", { name: "Page not found" }),
        ).toBeVisible();
        await expect(page.getByText(marker, { exact: true })).toHaveCount(0);
      }
    } finally {
      await context.close();
    }
  } finally {
    const cleanupB = await b
      .from("items")
      .delete()
      .eq("owner_id", ownerB)
      .eq("id", itemBId);
    expect(cleanupB.error).toBeNull();
    for (const { table, key, id } of fixtures) {
      const result = await a
        .from(table)
        .delete()
        .eq("owner_id", ownerId)
        .eq(key, id);
      expect(result.error, `Cleanup for ${table}`).toBeNull();
    }
  }
});

test("logged-out clients lack grants on tables, views, and library RPCs", async () => {
  const anon = createTestClient();
  for (const table of [
    "collections",
    "items",
    "tags",
    "item_tags",
    "library_items",
    "library_tags",
  ]) {
    const result = await anon.from(table).select("*").limit(1);
    expect(result.data, table).toBeNull();
    expect(result.error?.code, table).toBe("42501");
  }
  for (const [rpc, args] of [
    ["find_library_items", { term: "", item_type: null, result_limit: 1 }],
    ["save_library_item", { item_key: null, payload: {}, tag_names: [] }],
  ] as const) {
    expect((await anon.rpc(rpc, args)).error?.code, rpc).toBe("42501");
  }
});
