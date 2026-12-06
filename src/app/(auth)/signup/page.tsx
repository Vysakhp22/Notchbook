import { supabaseConfig } from "@/lib/supabase/config";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return <AuthForm mode="signup" enabled={Boolean(supabaseConfig)} />;
}
