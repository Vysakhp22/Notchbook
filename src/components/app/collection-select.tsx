import type { ComponentProps } from "react";
import { Select } from "@/components/ui/fields";
import type { Collection } from "@/domain/schemas";
import { COLLECTION_COPY } from "@/lib/library-copy";

export function CollectionSelect({
  collections,
  ...props
}: ComponentProps<typeof Select> & { collections: readonly Collection[] }) {
  return (
    <Select {...props}>
      <option value="">{COLLECTION_COPY.none}</option>
      {collections.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </Select>
  );
}
