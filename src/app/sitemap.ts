import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/constants";
import { readSiteConfig } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const { origin, hasCanonicalOrigin } = readSiteConfig();
  return hasCanonicalOrigin
    ? [{ url: new URL(ROUTES.landing, origin).href }]
    : [];
}
