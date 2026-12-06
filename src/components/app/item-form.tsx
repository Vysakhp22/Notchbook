"use client";

import { FORM_COPY, LIBRARY_COPY } from "@/lib/library-copy";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Confirmation } from "@/components/ui/confirmation";
import { notify } from "@/lib/notify";
import { Button } from "@/components/ui/button";
import {
  fieldAccessibility,
  FormField,
  Input,
  Select,
} from "@/components/ui/fields";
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

export function ItemForm({ item }: { item?: Item }) {
  const router = useRouter();
  const permitLeave = useRef(false);
  const guardSearchNavigation = useSearchNavigationGuard();
  const { library, repository } = useLibrary();
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    clearErrors,
    setError,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ItemFormValues, unknown, ItemDraft>({
    defaultValues: getFormValues(item),
    resolver: zodResolver(itemFormSchema),
  });
  const [type, url] = useWatch({ name: ["type", "url"], control });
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
      await repository.save(draft, item?.id);
      notify.success(item ? "Item updated." : "Item created.");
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
            <Select
              id="item-collection"
              {...fieldAccessibility(
                "item-collection",
                errors.collectionId?.message,
              )}
              {...register("collectionId")}
            >
              <option value="">{FORM_COPY.chooseCollection}</option>
              {library.collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </Select>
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
                disabled={isSubmitting}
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
            <Button type="submit" disabled={isSubmitting}>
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
