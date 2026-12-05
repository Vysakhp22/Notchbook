import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScopedLibrary } from "@/components/app/scoped-library";
import { tagId } from "@/domain/item-details";
import { tagSchema } from "@/domain/schemas";

export const metadata: Metadata = { title: "Tag" };

export default async function TagPage({
  params,
}: PageProps<"/app/tags/[tag]">) {
  const { tag } = await params;
  if (!tagSchema.shape.id.safeParse(tag).success) notFound();
  return <ScopedLibrary key={tag} id={tagId(tag)} scope="tag" />;
}
