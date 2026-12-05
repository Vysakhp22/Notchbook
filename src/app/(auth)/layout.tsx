import type { ReactNode } from "react";
import { Logo } from "@/components/app/branding";
import { ThemeToggle } from "@/components/theme";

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
            The fast way back to knowing
          </p>
          <p className="text-display font-semibold">
            Everything worth saving. One search away.
          </p>
          <p className="text-secondary">
            Commands, code, notes, links, and skills organized for the moment
            you need them.
          </p>
          <div className="mt-6 grid gap-3 rounded-lg bg-raised p-6">
            <p className="text-label font-semibold text-link uppercase">
              In your library
            </p>
            <p className="font-medium">Search “deploy” and keep moving.</p>
            <code className="font-mono text-code wrap-anywhere text-secondary">
              kubectl rollout status deployment/api
            </code>
          </div>
        </div>
      </header>
      <main className="grid min-w-0 place-items-center px-6 py-10 sm:px-12 lg:py-16">
        {children}
      </main>
    </div>
  );
}
