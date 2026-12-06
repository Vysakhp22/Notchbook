"use client";

import { toast } from "sonner";

export const sessionExpiredEvent = "notchbook:session-expired";

const expiredCodes = new Set([
  "PGRST301",
  "PGRST303",
  "session_not_found",
  "refresh_token_not_found",
]);

export const notify = {
  success(message: string, undo?: () => Promise<void>) {
    toast.success(
      message,
      undo
        ? {
            action: {
              label: "Undo",
              onClick: () =>
                void undo().then(
                  () => toast.success("Item restored."),
                  (error: unknown) => {
                    notify.error(
                      "Could not restore the item. Try again.",
                      error,
                    );
                  },
                ),
            },
          }
        : undefined,
    );
  },
  error(message: string, error?: unknown) {
    if (process.env.NODE_ENV === "development" && error) console.error(error);
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      typeof error.code === "string" &&
      expiredCodes.has(error.code)
    ) {
      window.dispatchEvent(new Event(sessionExpiredEvent));
      return;
    }
    toast.error(message);
  },
};
