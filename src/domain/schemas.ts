import { z } from "@/lib/validation";
import { LIMITS } from "@/lib/constants";
import { ITEM_TYPES, SKILL_STATUSES } from "./registry";

const id = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/i)
  .max(LIMITS.title);
const name = z.string().trim().min(1).max(LIMITS.tag);
export const tagSchema = z.object({ id: name, name });
export const collectionSchema = z.object({
  id,
  name: z.string().trim().min(1).max(LIMITS.title),
});
export const collectionAssignmentSchema = id.or(z.literal(""));
export const itemTypeSchema = z.enum(ITEM_TYPES);
export const skillStatusSchema = z.enum(SKILL_STATUSES);
export const httpUrlSchema = z
  .string()
  .trim()
  .max(LIMITS.url)
  .pipe(
    z.url({
      protocol: /^https?$/i,
      error: "Enter a valid URL starting with http:// or https://.",
    }),
  )
  .transform((value) => new URL(value).href);

const content = z
  .string()
  .max(LIMITS.body)
  .refine(
    (value) => value.trim().length > 0,
    "Enter the text you want to save.",
  );

const base = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(LIMITS.title),
  tags: z.array(name).max(LIMITS.tags),
  collectionId: collectionAssignmentSchema,
  description: z.string().trim().max(LIMITS.description),
});

const variants = {
  command: base.extend({ type: z.literal("command"), content }),
  snippet: base.extend({
    type: z.literal("snippet"),
    content,
    language: z
      .string()
      .trim()
      .min(1, "Enter a language.")
      .max(LIMITS.language),
  }),
  note: base.extend({ type: z.literal("note"), content }),
  link: base.extend({ type: z.literal("link"), url: httpUrlSchema }),
  skill: base.extend({ type: z.literal("skill"), status: skillStatusSchema }),
};

export const itemDraftSchema = z.discriminatedUnion("type", [
  variants.command,
  variants.snippet,
  variants.note,
  variants.link,
  variants.skill,
]);

const metadata = {
  id,
  favorite: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  usedAt: z.iso.datetime(),
};

export const itemSchema = z.discriminatedUnion("type", [
  variants.command.extend(metadata),
  variants.snippet.extend(metadata),
  variants.note.extend(metadata),
  variants.link.extend(metadata),
  variants.skill.extend(metadata),
]);

export type Item = z.infer<typeof itemSchema>;
export type ItemDraft = z.infer<typeof itemDraftSchema>;
export type Collection = z.infer<typeof collectionSchema>;
export type Tag = z.infer<typeof tagSchema>;
export type SkillStatus = z.infer<typeof skillStatusSchema>;
