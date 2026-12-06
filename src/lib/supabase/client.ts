"use client";

import { createBrowserClient } from "@supabase/ssr";
import { authCookieName, requireSupabaseConfig } from "./config";

export function createSupabaseBrowserClient() {
  const { url, key } = requireSupabaseConfig();
  return createBrowserClient(url, key, {
    cookieOptions: { name: authCookieName },
  });
}
