"use client";

import { AUTH_COPY } from "@/lib/marketing-copy";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notify } from "@/lib/notify";
import { submitAuth } from "@/lib/supabase/auth-actions";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { fieldAccessibility, FormField, Input } from "@/components/ui/fields";
import { useHydrated } from "@/hooks/use-hydrated";
import { LIMITS, ROUTES } from "@/lib/constants";
import { authSettings, type AuthMode } from "./auth-settings";

type AuthValues = { email?: string; password?: string };

export function AuthForm({
  mode,
  notice = "",
}: {
  mode: AuthMode;
  notice?: string;
}) {
  const router = useRouter();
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
  useEffect(() => {
    if (notice) notify.error(notice);
  }, [notice]);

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
          try {
            const result = await submitAuth(mode, values);
            setFailed(Boolean(result.error));
            setFeedback(result.message);
            if (result.error) notify.error(result.message);
            else notify.success(result.message);
            if (result.destination) router.replace(result.destination);
          } catch (error) {
            const message = "Could not reach Notchbook. Try again.";
            setFeedback(message);
            setFailed(true);
            notify.error(message, error);
          } finally {
            if (hasPassword) resetField("password");
          }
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
            {isSubmitting ? "Please wait…" : settings.action}
          </Button>
        </fieldset>
      </form>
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
