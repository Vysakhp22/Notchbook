"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { fieldAccessibility, FormField, Input } from "@/components/ui/fields";
import { useHydrated } from "@/hooks/use-hydrated";
import { LIMITS, ROUTES } from "@/lib/constants";
import { authSettings, type AuthMode } from "./auth-settings";

type AuthValues = { email: string; password?: string };
const socialProviders = ["Google", "GitHub"] as const;

export function AuthForm({ mode }: { mode: AuthMode }) {
  const hydrated = useHydrated();
  const settings = authSettings[mode];
  const [feedback, setFeedback] = useState("");
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<AuthValues>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(settings.schema),
  });
  const hasPassword = mode !== "forgot";

  return (
    <div className="grid w-full max-w-field-width gap-6">
      <p className="text-label font-semibold text-link uppercase">
        {settings.eyebrow}
      </p>
      <h1 className="text-heading font-semibold">{settings.title}</h1>
      <p className="text-secondary">{settings.description}</p>
      <form
        className="grid gap-4"
        noValidate
        onSubmit={handleSubmit(() => {
          // Connect Supabase auth here once the account flows are implemented.
          if (hasPassword) resetField("password");
          setFeedback(settings.feedback);
        })}
        onChange={() => {
          if (feedback) setFeedback("");
        }}
      >
        <fieldset disabled={!hydrated} className="contents">
          <FormField
            id="auth-email"
            label="Email"
            error={errors.email?.message}
          >
            <Input
              id="auth-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...fieldAccessibility("auth-email", errors.email?.message)}
              {...register("email")}
            />
          </FormField>
          {hasPassword && (
            <FormField
              id="auth-password"
              label="Password"
              error={errors.password?.message}
            >
              <Input
                id="auth-password"
                type="password"
                maxLength={LIMITS.passwordMax}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                placeholder={
                  mode === "signup"
                    ? "Create a password"
                    : "Enter your password"
                }
                {...fieldAccessibility(
                  "auth-password",
                  errors.password?.message,
                )}
                {...register("password")}
              />
            </FormField>
          )}
          {mode === "login" && (
            <Link
              href={ROUTES.forgot}
              className="justify-self-end rounded-sm py-1 text-small text-link hover:underline"
            >
              Forgot password?
            </Link>
          )}
          <Button type="submit" className="mt-2 justify-self-center">
            {settings.action}
          </Button>
        </fieldset>
      </form>
      {hasPassword && (
        <div className="grid gap-2">
          <p className="text-label font-medium text-muted uppercase">
            Or continue with
          </p>
          {socialProviders.map((provider) => (
            <Button
              key={provider}
              variant="secondary"
              onClick={() =>
                setFeedback(
                  `Continue with ${provider} will be available when authentication is connected.`,
                )
              }
            >
              Continue with {provider}
            </Button>
          ))}
        </div>
      )}
      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-raised p-3 text-secondary"
        >
          {feedback}
        </p>
      )}
      <p className="flex flex-wrap gap-x-2 text-small text-secondary">
        {settings.alternateText}
        <Link
          href={settings.alternateHref}
          className="rounded-sm text-link hover:underline"
        >
          {settings.alternateLabel}
        </Link>
      </p>
    </div>
  );
}
