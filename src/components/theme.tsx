"use client";

import { Moon, Sun } from "lucide-react";
import { ThemeProvider as Provider, useTheme } from "next-themes";
import { type ReactNode, useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <Provider attribute="class" defaultTheme="dark" enableSystem={false}>
      {children}
    </Provider>
  );
}

export function ThemeToggle() {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { resolvedTheme, setTheme } = useTheme();
  const light = mounted && resolvedTheme === "light";
  const label = light ? "Switch to dark theme" : "Switch to light theme";
  const Icon = light ? Moon : Sun;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-secondary hover:bg-raised hover:text-foreground"
      onClick={() => setTheme(light ? "dark" : "light")}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}
