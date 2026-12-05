import type { ReactNode } from "react";
import { RepositoryProvider } from "@/components/app/repository-provider";
import { SearchProvider } from "@/components/app/search-provider";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <RepositoryProvider>
      <SearchProvider>{children}</SearchProvider>
    </RepositoryProvider>
  );
}
