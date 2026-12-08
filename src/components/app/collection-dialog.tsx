"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Tooltip } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormField, Input, fieldAccessibility } from "@/components/ui/fields";
import { collectionSchema, type Collection } from "@/domain/schemas";
import { LABELS, LIMITS, ROUTES } from "@/lib/constants";
import { COLLECTION_COPY, FORM_COPY } from "@/lib/library-copy";
import { notify } from "@/lib/notify";
import { useRepository } from "./repository-provider";

export function CollectionDialog({
  collection,
  iconOnly = false,
  disabled,
  onSaved,
}: {
  collection?: Collection;
  iconOnly?: boolean;
  disabled?: boolean;
  onSaved?: (collection: Collection) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const fieldId = useId();
  const nameField = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const restoringFocus = useRef(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const repository = useRepository();
  const label = collection ? COLLECTION_COPY.rename : COLLECTION_COPY.create;

  function changeOpen(next: boolean) {
    if (pending) return;
    setError(undefined);
    setOpen(next);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {iconOnly ? (
        <Tooltip.Provider>
          <Tooltip.Root
            open={tooltipOpen && !open}
            onOpenChange={(next) => {
              if (!restoringFocus.current) setTooltipOpen(next);
            }}
          >
            <Tooltip.Trigger asChild>
              <DialogTrigger asChild>
                <Button
                  ref={trigger}
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-sm"
                  aria-label={label}
                  disabled={disabled}
                >
                  <Plus aria-hidden="true" className="size-4" />
                </Button>
              </DialogTrigger>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                sideOffset={4}
                className="z-50 rounded-sm border border-border bg-raised px-2 py-1 text-small text-foreground shadow-card"
              >
                {label}
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      ) : (
        <DialogTrigger asChild>
          <Button variant="secondary" disabled={disabled}>
            {label}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent
        className="top-1/2 left-1/2 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          nameField.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (!iconOnly) return;
          event.preventDefault();
          setTooltipOpen(false);
          restoringFocus.current = true;
          trigger.current?.focus();
          restoringFocus.current = false;
        }}
        onKeyDown={(event) => {
          event.stopPropagation();
          // Also handle Escape inside the mobile navigation drawer.
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            changeOpen(false);
          }
        }}
      >
        <DialogTitle className="text-section font-semibold">
          {label}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {COLLECTION_COPY.namePrompt}
        </DialogDescription>
        <form
          className="grid gap-4"
          noValidate
          onSubmit={async (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (pending) return;
            const value = collectionSchema.shape.name.safeParse(
              new FormData(event.currentTarget).get("name"),
            );
            if (!value.success) {
              setError(COLLECTION_COPY.invalidName);
              nameField.current?.focus();
              return;
            }
            setError(undefined);
            setPending(true);
            try {
              const saved = await repository.saveCollection(
                value.data,
                collection?.id,
              );
              onSaved?.(saved);
              setOpen(false);
              notify.success(
                collection ? COLLECTION_COPY.renamed : COLLECTION_COPY.created,
              );
            } catch (failure) {
              if (
                failure instanceof Error &&
                "code" in failure &&
                failure.code === "23505"
              ) {
                setError(COLLECTION_COPY.duplicate);
              } else {
                setError(COLLECTION_COPY.saveError);
                notify.error(COLLECTION_COPY.saveError, failure);
              }
              nameField.current?.focus();
            } finally {
              setPending(false);
            }
          }}
        >
          <FormField id={fieldId} label={COLLECTION_COPY.name} error={error}>
            <Input
              ref={nameField}
              id={fieldId}
              name="name"
              defaultValue={collection?.name}
              maxLength={LIMITS.title}
              required
              readOnly={pending}
              onChange={() => setError(undefined)}
              {...fieldAccessibility(fieldId, error)}
            />
          </FormField>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => changeOpen(false)}
            >
              {LABELS.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? FORM_COPY.saving
                : collection
                  ? COLLECTION_COPY.renameSubmit
                  : COLLECTION_COPY.createSubmit}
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
      label={COLLECTION_COPY.delete}
      title={COLLECTION_COPY.deleteTitle(collection.name)}
      description={COLLECTION_COPY.deleteDescription}
      onConfirm={async () => {
        try {
          const undo = await repository.removeCollection(collection.id);
          notify.success(COLLECTION_COPY.deleted, undo, {
            success: COLLECTION_COPY.restored,
            error: COLLECTION_COPY.restoreError,
          });
          router.replace(ROUTES.app);
        } catch (error) {
          notify.error(COLLECTION_COPY.deleteError, error);
        }
      }}
    />
  );
}
