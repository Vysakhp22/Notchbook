"use client";

import { LIBRARY_COPY } from "@/lib/library-copy";
import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LABELS } from "@/lib/constants";
import { Sidebar, type SidebarProps } from "./sidebar";

export function MobileNavDrawer(props: SidebarProps) {
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLDivElement>(null);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={LIBRARY_COPY.openNavigation}
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        ref={drawer}
        className="inset-y-0 left-0 w-full max-w-sidebar-width rounded-none border-y-0 border-l-0 bg-sidebar p-0"
        onEscapeKeyDown={(event) => {
          // Let a dialog portaled from the drawer handle its own Escape key.
          if (
            event.target instanceof Element &&
            event.target.closest('[role="dialog"]') &&
            !drawer.current?.contains(event.target)
          ) {
            event.preventDefault();
          }
        }}
      >
        <DialogTitle className="sr-only">
          {LIBRARY_COPY.drawerTitle}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {LIBRARY_COPY.drawerDescription}
        </DialogDescription>
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-3 right-2"
            aria-label={LABELS.close}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </DialogClose>
        <Sidebar {...props} onNavigate={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
