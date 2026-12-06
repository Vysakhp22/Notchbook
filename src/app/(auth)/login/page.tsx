import { redirectSignedIn } from "@/lib/supabase/library-server";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  await redirectSignedIn();
  const { notice } = await searchParams;
  return (
    <AuthForm
      mode="login"
      notice={
        notice === "invalid-link"
          ? "This link could not be verified. Request a new link and open it in the same browser."
          : notice === "session"
            ? "Your session expired. Sign in again."
            : undefined
      }
    />
  );
}
