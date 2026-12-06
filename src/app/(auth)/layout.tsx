import type { Metadata } from "next";
import { AUTH_COPY } from "@/lib/marketing-copy";
import type { ReactNode } from "react";
import { Logo } from "@/components/app/branding";
import { ThemeToggle } from "@/components/theme";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[43%_minmax(0,1fr)]">
      <header className="bg-sidebar px-6 pt-6 lg:border-r lg:border-border lg:p-16">
        <div className="flex max-w-field-width items-center justify-between gap-4">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="mt-12 hidden max-w-field-width gap-6 lg:grid">
          <p className="text-label font-semibold text-link uppercase">
            {AUTH_COPY.railEyebrow}
          </p>
          <p className="text-display font-semibold">{AUTH_COPY.railTitle}</p>
          <p className="text-secondary">{AUTH_COPY.railDescription}</p>
        </div>
      </header>
      <main className="grid min-w-0 place-items-center px-6 py-10 sm:px-12 lg:py-16">
        {children}
      </main>
    </div>
  );
}
