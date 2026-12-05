"use client";

import { Dialog as Primitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;
export const DialogClose = Primitive.Close;

export function DialogContent({
  children,
  className,
  overlayClassName,
  ...props
}: ComponentProps<typeof Primitive.Content> & { overlayClassName?: string }) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        className={cn("fixed inset-0 z-40 bg-overlay", overlayClassName)}
      />
      <Primitive.Content
        className={cn(
          "fixed z-50 min-w-0 rounded-xl border border-border bg-surface p-6 shadow-card",
          className,
        )}
        {...props}
      >
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  );
}
