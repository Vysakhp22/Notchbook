import type { Metadata } from "next";
import { ScopedLibrary } from "@/components/app/scoped-library";
import { COLLECTION_COPY } from "@/lib/library-copy";

export const metadata: Metadata = { title: COLLECTION_COPY.unsorted };

export default function UnsortedPage() {
  return <ScopedLibrary scope="unsorted" />;
}
