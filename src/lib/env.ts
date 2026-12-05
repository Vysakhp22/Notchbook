import { z } from "@/lib/validation";

export const siteOriginSchema = z
  .url({ protocol: /^https?$/ })
  .transform((value) => new URL(value).origin);
export const env = {
  siteOrigin: siteOriginSchema.parse(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
};
