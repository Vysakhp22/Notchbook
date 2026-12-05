import { httpUrlSchema, type Item } from "./schemas";
import { STATUS_LABELS } from "./registry";

export function getItemExcerpt(item: Item) {
  switch (item.type) {
    case "command":
    case "snippet":
    case "note":
      return item.content;
    case "skill":
      return item.description || STATUS_LABELS[item.status];
    case "link":
      return displayUrl(item.url);
  }
}

export function getItemQualifier(item: Item) {
  if (item.type === "snippet") return item.language;
  if (item.type === "link" && new URL(item.url).hostname === "github.com")
    return "GitHub";
  return item.tags[0];
}

export function displayUrl(url: string) {
  const parsed = new URL(url);
  return `${parsed.host}${parsed.pathname === "/" ? "" : parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function getLinkPreview(value: string) {
  const result = httpUrlSchema.safeParse(value);
  if (!result.success) return null;
  const url = new URL(result.data);
  const ref = url.pathname.split("/").filter(Boolean).slice(0, 2);
  const github = url.hostname === "github.com" && ref.length === 2;
  return {
    kind: github ? "GitHub repository" : "Website",
    host: url.hostname,
    title: github ? ref.join("/") : displayUrl(result.data),
    description:
      github && ref.join("/") === "vercel/next.js"
        ? "The React framework for the web."
        : "",
  };
}

export function tagId(value: string) {
  return value.trim().toLowerCase();
}
