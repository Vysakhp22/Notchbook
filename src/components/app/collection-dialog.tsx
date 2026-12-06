"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormField, Input } from "@/components/ui/fields";
import type { Collection } from "@/domain/schemas";
import { LIMITS, ROUTES } from "@/lib/constants";
import { notify } from "@/lib/notify";
import { useRepository } from "./repository-provider";

export function CollectionDialog({
  collection,
  iconOnly = false,
}: {
  collection?: Collection;
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const repository = useRepository();
  const label = collection ? "Rename collection" : "New collection";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        {iconOnly ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-sm"
            aria-label={label}
            title={label}
          >
            <Plus aria-hidden="true" className="size-4" />
          </Button>
        ) : (
          <Button variant="secondary">{label}</Button>
        )}
      </DialogTrigger>
      <DialogContent
        className="top-1/2 left-1/2 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4"
        onKeyDown={(event) => {
          // Handle Escape even while the drawer is handing off focus to this dialog.
          if (
            event.key === "Escape" &&
            !event.nativeEvent.isComposing &&
            !pending
          ) {
            setOpen(false);
          }
        }}
      >
        <DialogTitle className="text-section font-semibold">
          {label}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Give the collection a name.
        </DialogDescription>
        <form
          className="grid gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (pending) return;
            const value = String(
              new FormData(event.currentTarget).get("name") ?? "",
            ).trim();
            if (!value) {
              notify.error("Enter a collection name.");
              return;
            }
            setPending(true);
            try {
              await repository.saveCollection(value, collection?.id);
              notify.success(
                collection ? "Collection renamed." : "Collection created.",
              );
              setOpen(false);
            } catch (error) {
              const duplicate =
                error instanceof Error &&
                "code" in error &&
                error.code === "23505";
              notify.error(
                duplicate
                  ? "You already have a collection with that name."
                  : "Could not save the collection. Try again.",
                error,
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <FormField id="collection-name" label="Collection name">
            <Input
              id="collection-name"
              name="name"
              defaultValue={collection?.name}
              maxLength={LIMITS.title}
              required
              disabled={pending}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save collection"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteCollection({ collection }: { collection: Collection }) {
  const repository = useRepository();
  const router = useRouter();
  return (
    <Confirmation
      label="Delete collection"
      title={`Delete ${collection.name}?`}
      description="Items in this collection will remain in your library."
      onConfirm={async () => {
        try {
          await repository.removeCollection(collection.id);
          notify.success("Collection deleted.");
          router.replace(ROUTES.app);
        } catch (error) {
          notify.error("Could not delete the collection. Try again.", error);
        }
      }}
    />
  );
}
