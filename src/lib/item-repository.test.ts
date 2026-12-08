import { createClient } from "@supabase/supabase-js";
import { expect, it, vi } from "vitest";
import { collections, items } from "../../tests/fixtures/library";
import { getLinkPreview } from "@/domain/item-details";
import { itemSchema } from "@/domain/schemas";
import { createItemRepository, selectUnsortedItems } from "./item-repository";

const item = items[0];
const row = {
  ...item,
  collection_id: item.collectionId,
  created_at: item.createdAt,
  updated_at: item.updatedAt,
  used_at: item.usedAt,
  language: null,
  status: null,
  url: null,
};

function repository(fetcher: typeof fetch) {
  const client = createClient("https://fixture.example", "test-only", {
    global: { fetch: fetcher },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return createItemRepository(
    () => client,
    {
      items: [item],
      collections: [...collections],
      tags: [],
    },
    "fixture-owner",
  );
}

it("validates registry fixtures and derives safe previews without fetching", () => {
  expect(items.every((entry) => itemSchema.safeParse(entry).success)).toBe(
    true,
  );
  expect(getLinkPreview("javascript:alert(1)")).toBeNull();
  expect(getLinkPreview("https://github.com/vercel/next.js")).toMatchObject({
    kind: "GitHub repository",
    title: "vercel/next.js",
  });
  expect(
    getLinkPreview("https://github.com.example.com/vercel/next.js")?.kind,
  ).toBe("Website");
});

it("rolls back an optimistic favorite after a rejected write", async () => {
  let fail!: () => void;
  const fetcher = vi.fn<typeof fetch>(
    () =>
      new Promise((resolve) => {
        fail = () =>
          resolve(
            Response.json(
              { message: "request failed", code: "fixture-failure" },
              { status: 400 },
            ),
          );
      }),
  );
  const repo = repository(fetcher);
  const operation = repo.toggleFavorite(item.id);
  const rejected = expect(operation).rejects.toThrow("request failed");
  expect(repo.getSnapshot().items[0].favorite).toBe(!item.favorite);
  await vi.waitFor(() => expect(fail).toBeTypeOf("function"));
  fail();
  await rejected;
  expect(repo.getSnapshot().items[0].favorite).toBe(item.favorite);
});

it("uses the database search function and parses the returned rows", async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json([row]));
  const repo = repository(fetcher);
  const results = await repo.search({ query: "dock", type: "command" });
  expect(results).toEqual([item]);
  expect(fetcher.mock.calls[0][0]).toContain("/rpc/find_library_items");
});

it("publishes collection moves immediately and restores membership if a write fails", async () => {
  let finish!: (response: Response) => void;
  const fetcher = vi.fn<typeof fetch>(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const repo = repository(fetcher);
  const move = repo.moveToCollection(item.id, "");
  const rejected = expect(move).rejects.toThrow("request failed");
  expect(selectUnsortedItems(repo.getSnapshot()).map(({ id }) => id)).toEqual([
    item.id,
  ]);
  await vi.waitFor(() => expect(finish).toBeTypeOf("function"));
  finish(Response.json({ message: "request failed" }, { status: 400 }));
  await rejected;
  expect(repo.getSnapshot().items[0]).toEqual(item);
  expect(selectUnsortedItems(repo.getSnapshot())).toEqual([]);

  const next = repo.moveToCollection(item.id, "");
  await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  finish(Response.json({ id: item.id }));
  await next;
  expect(selectUnsortedItems(repo.getSnapshot())).toHaveLength(1);
  const [request, init] = fetcher.mock.calls[1];
  expect(new URL(String(request)).searchParams.get("owner_id")).toBe(
    "eq.fixture-owner",
  );
  expect(JSON.parse(String(init?.body))).toMatchObject({ collection_id: null });
});

it("keeps deleted collection items in the library and can restore their membership", async () => {
  const collection = collections.find(({ id }) => id === item.collectionId);
  expect(collection).toBeDefined();
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json(collection))
    .mockResolvedValueOnce(new Response(null, { status: 201 }))
    .mockResolvedValueOnce(Response.json([{ id: item.id }]));
  const repo = repository(fetcher);
  const undo = await repo.removeCollection(item.collectionId);
  expect(selectUnsortedItems(repo.getSnapshot())).toEqual([
    { ...item, collectionId: "" },
  ]);
  expect(repo.getSnapshot().collections).not.toContainEqual(collection);
  await undo();
  expect(repo.getSnapshot().items).toEqual([item]);
  expect(repo.getSnapshot().collections).toContainEqual(collection);
});
