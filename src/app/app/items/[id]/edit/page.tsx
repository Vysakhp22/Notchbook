import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/app/item-form";
import { loadItem } from "@/lib/library-data";
import { requireLibrarySession } from "@/lib/supabase/library-server";
import { z } from "@/lib/validation";

export const metadata: Metadata = { title: "Edit item" };

export default async function EditItemPage({
  params,
}: PageProps<"/app/items/[id]/edit">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { supabase } = await requireLibrarySession();
  const item = await loadItem(supabase, id);
  if (!item) notFound();
  return <ItemForm item={item} />;
}
