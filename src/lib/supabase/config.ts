import { z } from "@/lib/validation";

const settings = z.object({
  url: z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin),
  key: z.string().startsWith("sb_publishable_"),
});

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfig = url || key ? settings.parse({ url, key }) : null;
export const authCookieName = "notchbook-auth";

export function requireSupabaseConfig() {
  if (!supabaseConfig) throw new Error("Supabase is not configured.");
  return supabaseConfig;
}
