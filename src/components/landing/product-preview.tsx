import { LANDING_COPY } from "@/lib/marketing-copy";
import { KeyboardHint } from "@/components/app/search-input";
import { ITEM_REGISTRY } from "@/domain/registry";

const illustration = [
  { type: "command", title: "Start the development server" },
  { type: "note", title: "Release checklist" },
] as const;

export function ProductPreview() {
  return (
    <section
      aria-label={LANDING_COPY.preview}
      className="grid min-h-80 min-w-0 content-start gap-4 rounded-xl border border-ring bg-surface p-5 shadow-focus sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-label font-semibold text-link uppercase">
          {LANDING_COPY.preview}
        </p>
        <KeyboardHint>Ctrl + K</KeyboardHint>
      </div>
      <p className="rounded-sm border border-border bg-input p-3 text-secondary">
        {LANDING_COPY.previewPlaceholder}
      </p>
      <ul aria-label={LANDING_COPY.previewResults} className="grid gap-4">
        {illustration.map(({ type, title }) => (
          <li
            key={type}
            className="flex min-h-15 flex-wrap items-center justify-between gap-x-3 rounded-md bg-raised px-4 py-3"
          >
            <span className="font-medium">{title}</span>
            <span className="text-label font-semibold text-link uppercase">
              {ITEM_REGISTRY[type].label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
