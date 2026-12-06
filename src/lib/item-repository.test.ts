import { createClient } from "@supabase/supabase-js";
import { expect, it, vi } from "vitest";
import { items } from "../../tests/fixtures/library";
import { getLinkPreview } from "@/domain/item-details";
import { itemSchema } from "@/domain/schemas";
import { createItemRepository } from "./item-repository";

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
      collections: [],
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
