import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/lib/constants";
import { readSiteConfig } from "@/lib/env";
import { supabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  context: RouteContext<"/auth/callback/[flow]">,
) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const { flow } = await context.params;
  let destination: string = ROUTES.login;

  if (supabaseConfig && code && (flow === "confirm" || flow === "recover")) {
    const supabase = await createSupabaseServerClient(true);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) destination = flow === "recover" ? ROUTES.reset : ROUTES.app;
  }

  const url = new URL(destination, readSiteConfig().origin);
  if (destination === ROUTES.login)
    url.searchParams.set("notice", "invalid-link");
  return NextResponse.redirect(url, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
