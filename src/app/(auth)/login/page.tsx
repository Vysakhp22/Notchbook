import { supabaseConfig } from "@/lib/supabase/config";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { notice } = await searchParams;
  return (
    <AuthForm
      mode="login"
      enabled={Boolean(supabaseConfig)}
      notice={
        notice === "invalid-link"
          ? "This link could not be verified. Request a new link and open it in the same browser."
          : undefined
      }
    />
  );
}
