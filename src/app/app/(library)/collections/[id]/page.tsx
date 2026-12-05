import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScopedLibrary } from "@/components/app/scoped-library";
import { collectionSchema } from "@/domain/schemas";
import { createItemRepository } from "@/lib/item-repository";

export const metadata: Metadata = { title: "Collection" };

export default async function CollectionPage({
  params,
}: PageProps<"/app/collections/[id]">) {
  const { id } = await params;
  if (
    !collectionSchema.shape.id.safeParse(id).success ||
    !createItemRepository()
      .getServerSnapshot()
      .collections.some((collection) => collection.id === id)
  )
    notFound();
  return <ScopedLibrary key={id} id={id} scope="collection" />;
}
