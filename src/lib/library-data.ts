import type { SupabaseClient } from "@supabase/supabase-js";
import {
  collectionSchema,
  itemSchema,
  tagSchema,
  type Item,
} from "@/domain/schemas";
import { z } from "@/lib/validation";

const fetchSize = 100;
const databaseItemSchema = z.object({
  id: z.string(),
  collection_id: z.string().nullable(),
  title: z.string(),
  description: z.string(),
  type: z.string(),
  content: z.string().nullable(),
  language: z.string().nullable(),
  url: z.string().nullable(),
  status: z.string().nullable(),
  tags: z.array(z.string()),
  favorite: z.boolean(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  used_at: z.iso.datetime({ offset: true }),
});

export function toItem(data: unknown): Item {
  const row = databaseItemSchema.parse(data);
  return itemSchema.parse({
    ...row,
    collectionId: row.collection_id ?? "",
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    usedAt: new Date(row.used_at).toISOString(),
  });
}

export function checkDatabase(
  error: { message: string; code?: string } | null,
) {
  if (error)
    throw Object.assign(new Error(error.message), { code: error.code });
}

async function listAll(
  client: SupabaseClient,
  table: "library_items" | "collections" | "library_tags",
) {
  const rows: unknown[] = [];
  for (let start = 0; ; start += fetchSize) {
    const builder = client
      .from(table)
      .select("*")
      .order("id")
      .range(start, start + fetchSize - 1);
    const { data, error } = await builder;
    checkDatabase(error);
    if (!data?.length) return rows;
    rows.push(...data);
    if (data.length < fetchSize) return rows;
  }
}

export async function loadLibrary(client: SupabaseClient) {
  const [items, collections, tags] = await Promise.all([
    listAll(client, "library_items"),
    listAll(client, "collections"),
    listAll(client, "library_tags"),
  ]);
  return {
    items: items.map(toItem),
    collections: z.array(collectionSchema).parse(collections),
    tags: z.array(tagSchema).parse(tags),
  };
}

export async function loadItem(client: SupabaseClient, id: string) {
  const { data, error } = await client
    .from("library_items")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  checkDatabase(error);
  return data ? toItem(data) : null;
}
