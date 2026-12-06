import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authCookieName, supabaseConfig } from "./config";

export async function refreshSupabaseSession(
  request: NextRequest,
  headers: Headers,
) {
  const hasSession = request.cookies
    .getAll()
    .some(
      ({ name }) =>
        name === authCookieName || name.startsWith(`${authCookieName}.`),
    );
  if (!supabaseConfig || !hasSession)
    return NextResponse.next({ request: { headers } });

  const updates = new Map<string, { value: string; options: CookieOptions }>();
  const cacheHeaders = new Headers({ "Cache-Control": "private, no-store" });
  const supabase = createServerClient(supabaseConfig.url, supabaseConfig.key, {
    cookieOptions: { name: authCookieName },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies, responseHeaders) {
        for (const { name, value, options } of cookies) {
          request.cookies.set(name, value);
          updates.set(name, { value, options });
        }
        new Headers(responseHeaders).forEach((value, name) =>
          cacheHeaders.set(name, value),
        );
      },
    },
  });

  await supabase.auth.getClaims();
  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) headers.set("cookie", cookieHeader);
  const response = NextResponse.next({ request: { headers } });
  cacheHeaders.forEach((value, name) => response.headers.set(name, value));
  for (const [name, { value, options }] of updates)
    response.cookies.set(name, value, options);
  return response;
}
