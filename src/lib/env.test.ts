import { expect, it } from "vitest";
import { siteOriginSchema } from "./env";

it("allows only HTTP(S) deployment origins and normalizes the URL", () => {
  expect(siteOriginSchema.parse("https://notchbook.example/preview")).toBe(
    "https://notchbook.example",
  );
  expect(siteOriginSchema.safeParse("file:///tmp/notchbook").success).toBe(
    false,
  );
});
