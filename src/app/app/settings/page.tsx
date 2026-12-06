import type { Metadata } from "next";
import { LibraryFrame } from "@/components/app/library-frame";
import { PageHeader } from "@/components/app/page-parts";
import { AccountForm } from "@/components/auth/account-form";
import { requireLibrarySession } from "@/lib/supabase/library-server";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const { supabase } = await requireLibrarySession();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error("Account settings could not be loaded.");
  const name: unknown = data.user?.user_metadata.display_name;

  return (
    <LibraryFrame>
      <div className="grid gap-6">
        <PageHeader title="Account settings" />
        <AccountForm name={typeof name === "string" ? name : ""} />
      </div>
    </LibraryFrame>
  );
}
