import { randomBytes } from "node:crypto";
import { type NextRequest } from "next/server";
import { contentSecurityPolicy } from "@/lib/content-security";

import { supabaseConfig } from "@/lib/supabase/config";
import { refreshSupabaseSession } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  const nonce = randomBytes(16).toString("base64");
  const policy = contentSecurityPolicy(nonce, supabaseConfig?.url);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);

  const response = await refreshSupabaseSession(request, headers);
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|3d/|icon\\.svg|opengraph-image|robots\\.txt|sitemap\\.xml|favicon\\.ico).*)",
  ],
};
