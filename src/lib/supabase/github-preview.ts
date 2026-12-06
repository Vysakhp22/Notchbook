"use server";

import { getLinkPreview } from "@/domain/item-details";
import { z } from "@/lib/validation";
import { requireLibrarySession } from "./library-server";

const repository = z.object({
  full_name: z.string(),
  description: z.string().nullable(),
});

export async function readGitHubPreview(value: string) {
  const preview = getLinkPreview(value);
  if (preview?.kind !== "GitHub repository") return null;
  await requireLibrarySession();

  const [owner, name] = preview.title.split("/");
  try {
    const response = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
      {
        headers: { Accept: "application/vnd.github+json" },
        redirect: "error",
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      },
    );
    if (!response.ok) return null;
    const result = repository.safeParse(await response.json());
    if (!result.success) return null;
    return {
      title: result.data.full_name,
      description: result.data.description,
    };
  } catch (error) {
    if (process.env.NODE_ENV === "development") console.error(error);
    return null;
  }
}
