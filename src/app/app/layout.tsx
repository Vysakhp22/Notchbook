import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants";
import { supabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RepositoryProvider } from "@/components/app/repository-provider";
import { SearchProvider } from "@/components/app/search-provider";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: ReactNode }) {
  let accountId: string | undefined;
  if (supabaseConfig) {
    const supabase = await createSupabaseServerClient(false);
    const { data } = await supabase.auth.getClaims();
    accountId = data?.claims.sub;
    if (!accountId) redirect(ROUTES.login);
  }

  return (
    <RepositoryProvider key={accountId} accountId={accountId}>
      <SearchProvider>{children}</SearchProvider>
    </RepositoryProvider>
  );
}
