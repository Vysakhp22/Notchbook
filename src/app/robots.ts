import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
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
      ],
    },
  };
}
