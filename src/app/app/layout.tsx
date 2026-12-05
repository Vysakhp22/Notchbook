import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RepositoryProvider } from "@/components/app/repository-provider";
import { SearchProvider } from "@/components/app/search-provider";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <RepositoryProvider>
      <SearchProvider>{children}</SearchProvider>
    </RepositoryProvider>
  );
}
