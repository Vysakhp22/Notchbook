import { redirectSignedIn } from "@/lib/supabase/library-server";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Sign up" };

export default async function SignupPage() {
  await redirectSignedIn();
  return <AuthForm mode="signup" />;
}
