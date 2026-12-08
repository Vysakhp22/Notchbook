import { expect, it } from "vitest";
import { getFormValues, itemFormSchema } from "./item-form-schema";

it("trims tags, deduplicates them, and keeps code formatting intact", () => {
  const data = itemFormSchema.parse({
    ...getFormValues(),
    title: " Command ",
    content: "  docker up\n",
    tags: " Git, git ,, Docker ",
  });
  expect(data).toMatchObject({
    title: "Command",
    content: "  docker up\n",
    tags: ["git", "Docker"],
  });
});

it("requires the fields for the current item type", () => {
  const raw = {
    ...getFormValues(),
    type: "link",
    title: "A bookmark",
    url: "javascript:alert(1)",
  };
  const invalid = itemFormSchema.safeParse(raw);
  expect(invalid.success).toBe(false);
  expect(invalid.error?.issues[0].path).toEqual(["url"]);
  expect(
    itemFormSchema.parse({ ...raw, url: "https://example.com" }),
  ).not.toHaveProperty("content");
});

it.each(["command", "snippet", "note", "link", "skill"] as const)(
  "accepts %s with no collection",
  (type) => {
    const draft = itemFormSchema.parse({
      ...getFormValues(),
      type,
      title: "Example",
      content: "Example text",
      language: "TypeScript",
      url: "https://example.com/",
    });
    expect(draft.collectionId).toBe("");
  },
);
