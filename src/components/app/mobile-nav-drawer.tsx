"use client";

import { LIBRARY_COPY } from "@/lib/library-copy";
import { Menu, X } from "lucide-react";
import { useState } from "react";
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
      <DialogContent className="inset-y-0 left-0 w-full max-w-sidebar-width overflow-auto rounded-none bg-sidebar p-0">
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
            className="absolute top-2 right-2"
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
