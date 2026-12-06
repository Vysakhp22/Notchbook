import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/constants";
import { readSiteConfig } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const { origin, indexable, hasCanonicalOrigin } = readSiteConfig();
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: {
      userAgent: "*",
      allow: ROUTES.landing,
      disallow: [
        ROUTES.app,
        ROUTES.login,
        ROUTES.signup,
        ROUTES.forgot,
        ROUTES.reset,
        ROUTES.authCallback("confirm"),
        ROUTES.authCallback("recover"),
      ],
    },
    sitemap: hasCanonicalOrigin
      ? new URL("/sitemap.xml", origin).href
      : undefined,
  };
}
