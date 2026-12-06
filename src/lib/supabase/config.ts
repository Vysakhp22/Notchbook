import { readSupabaseConfig } from "@/lib/env";

export const supabaseConfig = readSupabaseConfig();
export const authCookieName = "notchbook-auth";

export function requireSupabaseConfig() {
  return supabaseConfig ?? readSupabaseConfig(true);
}
