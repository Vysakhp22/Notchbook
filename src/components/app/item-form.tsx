"use client";

import { COLLECTION_COPY, FORM_COPY, LIBRARY_COPY } from "@/lib/library-copy";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Confirmation } from "@/components/ui/confirmation";
import { notify } from "@/lib/notify";
import { Button } from "@/components/ui/button";
import { fieldAccessibility, FormField, Input } from "@/components/ui/fields";
import {
  getFormValues,
  itemFormSchema,
  type ItemFormValues,
} from "@/domain/item-form-schema";
import { ITEM_REGISTRY } from "@/domain/registry";
import type { Item, ItemDraft } from "@/domain/schemas";
import { LABELS, ROUTES } from "@/lib/constants";
import { FilterChips } from "./filter-chips";
import { ItemFormField } from "./item-form-field";
import { PageHeader } from "./page-parts";
import { useSearchNavigationGuard } from "./search-provider";
import { useLibrary } from "./repository-provider";
import { CollectionDialog } from "./collection-dialog";
import { CollectionMove, moveItem } from "./collection-move";
import { CollectionSelect } from "./collection-select";

export function ItemForm({ item: initialItem }: { item?: Item }) {
  const router = useRouter();
  const permitLeave = useRef(false);
  const guardSearchNavigation = useSearchNavigationGuard();
  const { library, repository } = useLibrary();
  const item = initialItem
    ? (library.items.find((entry) => entry.id === initialItem.id) ??
      initialItem)
    : undefined;
  const [moving, setMoving] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    resetField,
    setFocus,
    clearErrors,
    setError,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ItemFormValues, unknown, ItemDraft>({
    defaultValues: getFormValues(item),
    resolver: zodResolver(itemFormSchema),
  });
  const [type, url, collectionId] = useWatch({
    name: ["type", "url", "collectionId"],
    control,
  });
  const collection = library.collections.find(({ id }) => id === collectionId);
  const collectionHint = library.collections.length
    ? undefined
    : "item-collection-hint";
  const definition = ITEM_REGISTRY[type];
  const title = item
    ? `${FORM_COPY.edit} ${definition.label.toLowerCase()}`
    : `${FORM_COPY.add} ${definition.label.toLowerCase()}`;

  useEffect(() => {
    setFocus(definition.fields[0].name);
  }, [definition, setFocus]);

  useEffect(() => {
    function confirmLeave(event: BeforeUnloadEvent) {
      if (!isDirty || permitLeave.current) return;
      event.preventDefault();
    }
    const unguard = guardSearchNavigation(
      () =>
        !isDirty || permitLeave.current || window.confirm(FORM_COPY.unsaved),
    );
    window.addEventListener("beforeunload", confirmLeave);
    return () => {
      unguard();
      window.removeEventListener("beforeunload", confirmLeave);
    };
  }, [guardSearchNavigation, isDirty]);

  async function saveDraft(draft: ItemDraft) {
    try {
      if (moving) return;
      const saved = await repository.save(
        { ...draft, collectionId: collection?.id ?? "" },
        item?.id,
      );
      notify.success(item ? "Item updated." : "Item created.");
      if (item && item.collectionId !== saved.collectionId) {
        notify.success(
          COLLECTION_COPY.moved(collection?.name ?? COLLECTION_COPY.unsorted),
        );
      }
      if (draft.tags.join(",") !== (item?.tags ?? []).join(","))
        notify.success("Tags updated.");
      permitLeave.current = true;
      router.push(ROUTES.app);
    } catch (error) {
      setError("root", { message: FORM_COPY.saveError });
      notify.error(FORM_COPY.saveError, error);
    }
  }

  function submitWithShortcut(event: KeyboardEvent<HTMLFormElement>) {
    if (
      event.key === "Enter" &&
      (event.metaKey || event.ctrlKey) &&
      !isSubmitting
    ) {
      event.preventDefault();
      event.currentTarget.requestSubmit();
    }
  }

  return (
    <main className="grid min-h-dvh min-w-0 items-center px-4 py-8 sm:px-6">
      <div className="mx-auto grid w-full max-w-form-width gap-4 rounded-xl border border-border bg-surface p-5 shadow-card sm:p-8">
        <PageHeader
          title={title}
          eyebrow={`${item ? FORM_COPY.editItem : FORM_COPY.newItem} / ${definition.label}`}
          description={definition.introduction}
        />
        <FilterChips
          mode="picker"
          value={type}
          onChange={(next) => {
            if (next !== "all" && next !== type) {
              clearErrors();
              setValue("type", next, { shouldDirty: true });
            }
          }}
        />
        <form
          noValidate
          onSubmit={(event) => void handleSubmit(saveDraft)(event)}
          onKeyDown={submitWithShortcut}
          className="grid min-w-0 gap-3"
        >
          {definition.fields.map((field) => (
            <ItemFormField
              key={field.name}
              field={field}
              registration={register(field.name)}
              error={errors[field.name]?.message}
              url={url}
            />
          ))}
          <FormField
            label={LIBRARY_COPY.collection}
            id="item-collection"
            error={errors.collectionId?.message}
          >
            <div className="flex min-w-0 items-center gap-2">
              <CollectionSelect
                id="item-collection"
                collections={library.collections}
                aria-describedby={collectionHint}
                {...(errors.collectionId &&
                  fieldAccessibility(
                    "item-collection",
                    errors.collectionId.message,
                  ))}
                {...register("collectionId")}
                value={collection?.id ?? ""}
                disabled={moving}
              />
              <CollectionDialog
                iconOnly
                disabled={moving || isSubmitting}
                onSaved={(saved) =>
                  setValue("collectionId", saved.id, { shouldDirty: true })
                }
              />
            </div>
            {collectionHint && (
              <p id={collectionHint} className="text-small text-muted">
                {COLLECTION_COPY.noneYet}
              </p>
            )}
            {item && (
              <div>
                <CollectionMove
                  item={item}
                  collections={library.collections}
                  disabled={moving || isSubmitting}
                  onMove={async (destination) => {
                    setMoving(true);
                    try {
                      if (await moveItem(repository, item.id, destination)) {
                        resetField("collectionId", {
                          defaultValue: destination?.id ?? "",
                        });
                      }
                    } finally {
                      setMoving(false);
                    }
                  }}
                />
              </div>
            )}
          </FormField>
          <FormField
            label={LIBRARY_COPY.tags}
            id="item-tags"
            error={errors.tags?.message}
          >
            <Input
              id="item-tags"
              placeholder={FORM_COPY.tagsExample}
              {...fieldAccessibility("item-tags", errors.tags?.message)}
              {...register("tags")}
            />
          </FormField>
          {errors.root?.message && (
            <p role="alert" className="text-danger">
              {errors.root.message}
            </p>
          )}
          <div className="mt-1 flex flex-wrap justify-between gap-2">
            <Button asChild variant="secondary">
              <Link
                href={ROUTES.app}
                onNavigate={(event) => {
                  if (
                    isDirty &&
                    !permitLeave.current &&
                    !window.confirm(FORM_COPY.unsaved)
                  )
                    event.preventDefault();
                }}
              >
                {LABELS.cancel}
              </Link>
            </Button>
            {item && (
              <Confirmation
                label="Delete item"
                title="Delete this item?"
                description="You can undo this from the notification."
                disabled={isSubmitting || moving}
                onConfirm={async () => {
                  try {
                    await repository.remove(item.id);
                    notify.success("Item deleted.", () =>
                      repository.restore(item.id),
                    );
                    permitLeave.current = true;
                    router.replace(ROUTES.app);
                  } catch (error) {
                    notify.error(
                      "Could not delete the item. Try again.",
                      error,
                    );
                  }
                }}
              />
            )}
            <Button type="submit" disabled={isSubmitting || moving}>
              {isSubmitting
                ? FORM_COPY.saving
                : item
                  ? FORM_COPY.saveChanges
                  : `${LIBRARY_COPY.save} ${definition.label.toLowerCase()}`}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
