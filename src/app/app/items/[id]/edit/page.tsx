import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditItem } from "@/components/app/edit-item";
import { LIMITS } from "@/lib/constants";

export const metadata: Metadata = { title: "Edit item" };

export default async function EditItemPage({
  params,
}: PageProps<"/app/items/[id]/edit">) {
  const { id } = await params;
  if (id.length > LIMITS.title || !/^[a-z0-9][a-z0-9-]*$/i.test(id)) notFound();
  return <EditItem id={id} />;
}
