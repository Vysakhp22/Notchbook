import type { NextConfig } from "next";
import { contentSecurityPolicy } from "./src/lib/content-security";

const config: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), clipboard-write=(self)",
          },
        ],
      },
      {
        source:
          "/:asset(icon.svg|opengraph-image|robots.txt|sitemap.xml|favicon.ico)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy() },
        ],
      },
    ];
  },
};

export default config;
