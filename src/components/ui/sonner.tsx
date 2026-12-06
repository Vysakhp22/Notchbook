"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ROUTES } from "@/lib/constants";
import { sessionExpiredEvent } from "@/lib/notify";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function Notifications() {
  const router = useRouter();
  useEffect(() => {
    const expired = () => router.replace(`${ROUTES.login}?notice=session`);
    window.addEventListener(sessionExpiredEvent, expired);
    return () => window.removeEventListener(sessionExpiredEvent, expired);
  }, [router]);
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      theme={resolvedTheme === "light" ? "light" : "dark"}
      className="notchbook-toaster"
      position="bottom-right"
      containerAriaLabel="Notifications"
      closeButton
      toastOptions={{ className: "notchbook-toast" }}
    />
  );
}
