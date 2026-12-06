import { FORM_COPY } from "@/lib/library-copy";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { notify } from "@/lib/notify";
import { readGitHubPreview } from "@/lib/supabase/github-preview";
import type { UseFormRegisterReturn } from "react-hook-form";
import {
  fieldAccessibility,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/fields";
import { getLinkPreview } from "@/domain/item-details";
import {
  type ItemField,
  SKILL_STATUSES,
  STATUS_LABELS,
} from "@/domain/registry";
import { LIMITS } from "@/lib/constants";

type ItemFormFieldProps = {
  field: ItemField;
  registration: UseFormRegisterReturn;
  error?: string;
  url: string;
};

function LinkPreview({ value }: { value: string }) {
  const preview = getLinkPreview(value);
  const [details, setDetails] = useState<{
    title: string;
    description: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  if (!preview) return null;

  return (
    <div className="grid min-w-0 gap-2">
      <p className="text-label font-semibold text-link uppercase">
        {FORM_COPY.preview} · {preview.kind}
      </p>
      <div className="grid gap-2 rounded-md border border-border bg-raised p-4 wrap-anywhere">
        <p className="text-label font-semibold text-link uppercase">
          {preview.host}
        </p>
        <p className="font-medium">{details?.title ?? preview.title}</p>
        {details?.description && (
          <p className="text-small text-secondary">{details.description}</p>
        )}
        {preview.kind === "GitHub repository" && !details && (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                const result = await readGitHubPreview(value);
                if (result) setDetails(result);
                else
                  notify.error(
                    "Could not load repository details. You can still save the link.",
                  );
              } catch (error) {
                notify.error(
                  "Could not load repository details. You can still save the link.",
                  error,
                );
              } finally {
                setLoading(false);
              }
            }}
          >
            {loading ? "Loading repository…" : "Load repository details"}
          </Button>
        )}
      </div>
    </div>
  );
}

export function ItemFormField({
  field,
  registration,
  error,
  url,
}: ItemFormFieldProps) {
  const id = `item-${field.name}`;
  const props = {
    id,
    placeholder: field.placeholder,
    ...fieldAccessibility(id, error),
    ...registration,
  };
  let control: ReactNode;

  if (field.control === "status") {
    control = (
      <Select {...props}>
        {SKILL_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </Select>
    );
  } else if (field.control === "textarea" || field.control === "code") {
    control = (
      <Textarea
        {...props}
        rows={4}
        maxLength={LIMITS.body}
        className={field.control === "code" ? "font-mono text-code" : undefined}
      />
    );
  } else {
    const maxLength =
      field.name === "url"
        ? LIMITS.url
        : field.name === "language"
          ? LIMITS.language
          : field.name === "description"
            ? LIMITS.description
            : LIMITS.title;
    control = (
      <Input
        {...props}
        type={field.control === "url" ? "url" : "text"}
        maxLength={maxLength}
      />
    );
  }

  return (
    <>
      <FormField id={id} label={field.label} error={error}>
        {control}
      </FormField>
      {field.control === "url" && <LinkPreview key={url} value={url} />}
    </>
  );
}
