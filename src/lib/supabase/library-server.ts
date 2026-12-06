import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants";
import { loadLibrary } from "@/lib/library-data";
import { authCookieName, supabaseConfig } from "./config";
import { createSupabaseServerClient } from "./server";

export const requireLibrarySession = cache(async () => {
  if (!supabaseConfig) redirect(ROUTES.login);
  const supabase = await createSupabaseServerClient(false);
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.sub) {
    const hasCookie = (await cookies())
      .getAll()
      .some(
        ({ name }) =>
          name === authCookieName || name.startsWith(`${authCookieName}.`),
      );
    redirect(hasCookie ? `${ROUTES.login}?notice=session` : ROUTES.login);
  }
  return { supabase, accountId: data.claims.sub };
});

export const readLibrary = cache(async () => {
  const { supabase } = await requireLibrarySession();
  return loadLibrary(supabase);
});

export async function redirectSignedIn() {
  if (!supabaseConfig) return;
  const supabase = await createSupabaseServerClient(false);
  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub) redirect(ROUTES.app);
}
