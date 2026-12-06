import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { ROUTES } from "@/lib/constants";
import { supabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPasswordPage() {
  if (!supabaseConfig) redirect(ROUTES.forgot);
  const supabase = await createSupabaseServerClient(false);
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.sub) redirect(ROUTES.forgot);
  return <AuthForm mode="reset" enabled />;
}
