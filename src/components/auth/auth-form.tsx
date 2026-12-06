"use client";

import { AUTH_COPY } from "@/lib/marketing-copy";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { submitAuth } from "@/lib/supabase/auth-actions";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { fieldAccessibility, FormField, Input } from "@/components/ui/fields";
import { useHydrated } from "@/hooks/use-hydrated";
import { LIMITS, ROUTES } from "@/lib/constants";
import { authSettings, type AuthMode } from "./auth-settings";

type AuthValues = { email?: string; password?: string };
const socialProviders = ["Google", "GitHub"] as const;

export function AuthForm({
  mode,
  enabled = false,
  notice = "",
}: {
  mode: AuthMode;
  enabled?: boolean;
  notice?: string;
}) {
  const hydrated = useHydrated();
  const settings = authSettings[mode];
  const [feedback, setFeedback] = useState(notice);
  const [failed, setFailed] = useState(Boolean(notice));
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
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
        onSubmit={handleSubmit(async (values) => {
          setFailed(false);
          if (enabled) {
            const result = await submitAuth(mode, values);
            setFailed(Boolean(result.error));
            setFeedback(result.message);
          } else {
            setFeedback(settings.feedback);
          }
          if (hasPassword) resetField("password");
        })}
        onChange={() => {
          if (feedback) setFeedback("");
        }}
      >
        <fieldset disabled={!hydrated || isSubmitting} className="contents">
          {mode !== "reset" && (
            <FormField
              id="auth-email"
              label={AUTH_COPY.email}
              error={errors.email?.message}
            >
              <Input
                id="auth-email"
                type="email"
                placeholder={AUTH_COPY.emailPlaceholder}
                autoComplete="email"
                {...fieldAccessibility("auth-email", errors.email?.message)}
                {...register("email")}
              />
            </FormField>
          )}
          {hasPassword && (
            <FormField
              id="auth-password"
              label={AUTH_COPY.password}
              error={errors.password?.message}
            >
              <Input
                id="auth-password"
                type="password"
                maxLength={LIMITS.passwordMax}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                placeholder={
                  mode !== "login"
                    ? AUTH_COPY.createPassword
                    : AUTH_COPY.enterPassword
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
              {AUTH_COPY.forgotPassword}
            </Link>
          )}
          <Button type="submit" className="mt-2 justify-self-center">
            {settings.action}
          </Button>
        </fieldset>
      </form>
      {!enabled && hasPassword && (
        <div className="grid gap-2">
          <p className="text-label font-medium text-muted uppercase">
            {AUTH_COPY.socialHeading}
          </p>
          {socialProviders.map((provider) => (
            <Button
              key={provider}
              variant="secondary"
              onClick={() =>
                setFeedback(
                  `${AUTH_COPY.continueWith} ${provider} ${AUTH_COPY.authPending}`,
                )
              }
            >
              {AUTH_COPY.continueWith} {provider}
            </Button>
          ))}
        </div>
      )}
      {feedback && (
        <p
          role={failed ? "alert" : "status"}
          className="rounded-md border border-border bg-raised p-3 text-secondary"
        >
          {feedback}
        </p>
      )}
      <p className="text-center text-body text-secondary">
        {settings.alternateText}{" "}
        <Link
          href={settings.alternateHref}
          className="inline-block rounded-sm px-1 py-1 font-medium text-link underline underline-offset-4 hover:text-foreground"
        >
          {settings.alternateLabel}
        </Link>
      </p>
    </div>
  );
}
