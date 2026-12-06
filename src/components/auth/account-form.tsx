"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/fields";
import { ROUTES } from "@/lib/constants";
import { notify } from "@/lib/notify";
import { saveDisplayName, signOut } from "@/lib/supabase/auth-actions";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant="secondary"
      disabled={pending}
      onClick={async () => {
        if (pending) return;
        setPending(true);
        try {
          const result = await signOut();
          if (result.error) notify.error(result.message);
          else {
            notify.success(result.message);
            router.replace(ROUTES.login);
          }
        } catch (error) {
          notify.error("Could not sign out. Try again.", error);
        } finally {
          setPending(false);
        }
      }}
    >
      {pending ? "Signing out…" : "Sign out"}
    </Button>
  );
}

export function AccountForm({ name }: { name: string }) {
  const [pending, setPending] = useState(false);

  return (
    <div className="grid max-w-form-width gap-4">
      <form
        className="grid gap-3"
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending) return;
          setPending(true);
          try {
            const result = await saveDisplayName(
              new FormData(event.currentTarget).get("name"),
            );
            if (result.error) notify.error(result.message);
            else notify.success(result.message);
          } catch (error) {
            notify.error("Could not save your display name.", error);
          } finally {
            setPending(false);
          }
        }}
      >
        <FormField label="Display name" id="display-name">
          <Input
            id="display-name"
            name="name"
            autoComplete="name"
            required
            maxLength={80}
            defaultValue={name}
            disabled={pending}
          />
        </FormField>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save display name"}
        </Button>
      </form>
      <Button asChild variant="secondary">
        <Link href={ROUTES.reset}>Change password</Link>
      </Button>
      <SignOutButton />
    </div>
  );
}
