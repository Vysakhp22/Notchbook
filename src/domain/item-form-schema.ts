import { z } from "@/lib/validation";
import { tagId } from "./item-details";
import {
  itemDraftSchema,
  itemTypeSchema,
  skillStatusSchema,
  type Item,
} from "./schemas";

export const itemFormSchema = z
  .object({
    type: itemTypeSchema,
    title: z.string(),
    tags: z.string(),
    collectionId: z.string(),
    description: z.string(),
    content: z.string(),
    language: z.string(),
    url: z.string(),
    status: skillStatusSchema,
  })
  .transform((raw, context) => {
    const tags = new Map<string, string>();
    for (const token of raw.tags.split(",")) {
      const name = token.trim();
      if (name) tags.set(tagId(name), name);
    }

    const result = itemDraftSchema.safeParse({
      ...raw,
      tags: [...tags.values()],
    });
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      context.addIssue({
        code: "custom",
        path: issue.path,
        message: issue.message,
      });
    }
    return z.NEVER;
  });

export type ItemFormValues = z.input<typeof itemFormSchema>;

export function getFormValues(item?: Item): ItemFormValues {
  return {
    type: item?.type ?? "command",
    title: item?.title ?? "",
    tags: item?.tags.join(", ") ?? "",
    collectionId: item?.collectionId ?? "",
    description: item?.description ?? "",
    content: item && "content" in item ? item.content : "",
    language: item?.type === "snippet" ? item.language : "",
    url: item?.type === "link" ? item.url : "",
    status: item?.type === "skill" ? item.status : "to-learn",
  };
}
