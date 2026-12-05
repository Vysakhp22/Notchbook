import { FORM_COPY } from "@/lib/library-copy";
import type { ReactNode } from "react";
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

function LinkPreview({ value, example }: { value: string; example: string }) {
  const preview = getLinkPreview(value || example);

  if (!preview) return null;

  return (
    <div className="grid min-w-0 gap-2">
      <p className="text-label font-semibold text-link uppercase">
        {value ? FORM_COPY.preview : FORM_COPY.previewExample} · {preview.kind}
      </p>
      <div className="grid gap-2 rounded-md border border-border bg-raised p-4 wrap-anywhere">
        <p className="text-label font-semibold text-link uppercase">
          {preview.host}
        </p>
        <p className="font-medium">{preview.title}</p>
        {preview.description && (
          <p className="text-small text-secondary">{preview.description}</p>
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
      {field.control === "url" && (
        <LinkPreview value={url} example={field.placeholder ?? ""} />
      )}
    </>
  );
}
