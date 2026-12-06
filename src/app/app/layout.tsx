import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RepositoryProvider } from "@/components/app/repository-provider";
import { SearchProvider } from "@/components/app/search-provider";
import {
  readLibrary,
  requireLibrarySession,
} from "@/lib/supabase/library-server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: ReactNode }) {
  const [{ accountId }, library] = await Promise.all([
    requireLibrarySession(),
    readLibrary(),
  ]);
  return (
    <RepositoryProvider key={accountId} initial={library} ownerId={accountId}>
      <SearchProvider>{children}</SearchProvider>
    </RepositoryProvider>
  );
}
