import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { authCookieName, requireSupabaseConfig } from "./config";

export async function createSupabaseServerClient(writable: boolean) {
  const { url, key } = requireSupabaseConfig();
  const store = await cookies();

  return createServerClient(url, key, {
    cookieOptions: { name: authCookieName },
    cookies: {
      getAll: () => store.getAll(),
      setAll(updates) {
        if (!writable) return;
        for (const { name, value, options } of updates) {
          store.set(name, value, options);
        }
      },
    },
  });
}
