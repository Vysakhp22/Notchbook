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
  success(
    message: string,
    undo?: () => Promise<void>,
    undoMessages = {
      success: "Item restored.",
      error: "Could not restore the item. Try again.",
    },
  ) {
    toast.success(
      message,
      undo
        ? {
            action: {
              label: "Undo",
              onClick: () =>
                void undo().then(
                  () => toast.success(undoMessages.success),
                  (error: unknown) => {
                    notify.error(undoMessages.error, error);
                  },
                ),
            },
          }
        : undefined,
    );
  },
  error(message: string, error?: unknown) {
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
