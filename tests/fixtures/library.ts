import type { Collection, Item, ItemDraft, Tag } from "@/domain/schemas";

export const collections: readonly Collection[] = [
  { id: "devops", name: "DevOps" },
  { id: "code-patterns", name: "Code patterns" },
  { id: "reading-list", name: "Reading list" },
];

export const tags: readonly Tag[] = [
  { id: "docker", name: "docker" },
  { id: "git", name: "git" },
  { id: "k8s", name: "k8s" },
  { id: "react", name: "react" },
];

const base = {
  favorite: false,
  createdAt: "2026-12-05T06:00:00.000Z",
  updatedAt: "2026-12-05T08:00:00.000Z",
};

function item(
  id: string,
  draft: ItemDraft,
  usedAt: string,
  favorite = base.favorite,
): Item {
  return { ...base, ...draft, id, usedAt, favorite };
}

export const items: readonly Item[] = [
  item(
    "restart-api",
    {
      type: "command",
      title: "Restart the API container",
      content: "docker restart staging-api",
      description: "Restart one service without rebuilding the stack.",
      collectionId: "devops",
      tags: ["docker"],
    },
    "2026-12-05T10:00:00.000Z",
    true,
  ),
  item(
    "fetch-json",
    {
      type: "snippet",
      title: "Fetch JSON safely",
      content: "const data = await fetch(url);",
      language: "JavaScript",
      description: "Use this small pattern for async requests.",
      collectionId: "code-patterns",
      tags: ["react"],
    },
    "2026-12-05T11:00:00.000Z",
  ),
  item(
    "release-checklist",
    {
      type: "note",
      title: "Release checklist",
      content:
        "Check migrations, flags, rollback plan, and owner handoff before deploying.",
      description: "",
      collectionId: "devops",
      tags: ["operations", "git"],
    },
    "2026-12-05T10:50:00.000Z",
  ),
  item(
    "nextjs-repository",
    {
      type: "link",
      title: "Next.js repository",
      url: "https://github.com/vercel/next.js",
      description: "The React framework for the web.",
      collectionId: "reading-list",
      tags: ["react", "github"],
    },
    "2026-12-05T09:00:00.000Z",
    true,
  ),
  item(
    "kubernetes-networking",
    {
      type: "skill",
      title: "Kubernetes networking",
      status: "learning",
      description: "Services, ingress, and DNS across clusters.",
      collectionId: "devops",
      tags: ["infrastructure", "k8s"],
    },
    "2026-12-05T10:40:00.000Z",
  ),
  item(
    "figma-shortcuts",
    {
      type: "link",
      title: "Figma keyboard shortcuts",
      url: "https://help.figma.com/",
      description: "A fast reference for editing and collaboration.",
      collectionId: "reading-list",
      tags: ["documentation"],
    },
    "2026-12-05T10:30:00.000Z",
  ),
];
