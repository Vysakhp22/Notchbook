"use server";

import { authSettings } from "@/components/auth/auth-settings";
import { ROUTES } from "@/lib/constants";
import { readSiteConfig } from "@/lib/env";
import { z } from "@/lib/validation";
import { supabaseConfig } from "./config";
import { createSupabaseServerClient } from "./server";

type AuthFeedback = { message: string; error?: boolean; destination?: string };
const modeSchema = z.enum(["login", "signup", "forgot", "reset"]);

function callback(flow: "confirm" | "recover") {
  return new URL(ROUTES.authCallback(flow), readSiteConfig().origin).href;
}

export async function submitAuth(
  inputMode: unknown,
  values: unknown,
): Promise<AuthFeedback> {
  const modeResult = modeSchema.safeParse(inputMode);
  if (!modeResult.success || !supabaseConfig) {
    return { message: "Authentication is unavailable.", error: true };
  }

  const mode = modeResult.data;
  const result = authSettings[mode].schema.safeParse(values);
  if (!result.success) {
    return { message: "Check the form and try again.", error: true };
  }

  const supabase = await createSupabaseServerClient(true);
  const { email, password } = result.data;

  switch (mode) {
    case "login": {
      if (!email || !password) break;
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error?.status === 429)
        return {
          message: "Too many attempts. Wait a little before trying again.",
          error: true,
        };
      if (error)
        return {
          message:
            "Could not sign in. Check your email and password and try again.",
          error: true,
        };
      return { message: "Signed in.", destination: ROUTES.app };
    }
    case "signup": {
      if (!email || !password) break;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: callback("confirm") },
      });
      if (error)
        return {
          message:
            "Could not create an account. Try again or log in if you already have an account.",
          error: true,
        };
      if (data.session)
        return { message: "Account created.", destination: ROUTES.app };
      return {
        message:
          "Check your email for a confirmation link. Open it in this browser.",
      };
    }
    case "forgot": {
      if (!email) break;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: callback("recover"),
      });
      if (error && error.status !== 404)
        return {
          message: "Could not request a reset right now. Try again shortly.",
          error: true,
        };
      return {
        message:
          "If that email is registered, a reset link will arrive shortly. Open it in this browser.",
      };
    }
    case "reset": {
      if (!password) break;
      const { error } = await supabase.auth.updateUser({ password });
      if (error)
        return {
          message:
            "Could not update your password. Request a new reset link and try again.",
          error: true,
        };
      return { message: "Password updated.", destination: ROUTES.app };
    }
  }

  return { message: "Check the form and try again.", error: true };
}

export async function signOut(): Promise<AuthFeedback> {
  if (!supabaseConfig)
    return { message: "Sign-out is unavailable.", error: true };
  const supabase = await createSupabaseServerClient(true);
  const { error } = await supabase.auth.signOut({ scope: "local" });
  return error
    ? { message: "Could not sign out. Try again.", error: true }
    : { message: "Signed out.", destination: ROUTES.login };
}

export async function saveDisplayName(input: unknown): Promise<AuthFeedback> {
  const result = z.string().trim().min(1).max(80).safeParse(input);
  if (!supabaseConfig || !result.success)
    return {
      message: "Enter a display name up to 80 characters.",
      error: true,
    };
  const supabase = await createSupabaseServerClient(true);
  const { error } = await supabase.auth.updateUser({
    data: { display_name: result.data },
  });
  return error
    ? { message: "Could not save your display name.", error: true }
    : { message: "Display name saved." };
}
