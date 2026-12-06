import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("shows an illustrated preview, links to the library, and serves social metadata", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Notchbook | Find what you saved.");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /\/opengraph-image/,
  );
  const social = await request.get("/opengraph-image");
  expect(social.ok()).toBe(true);
  expect(social.headers()["content-type"]).toContain("image/png");
  const image = await social.body();
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(sitemap.headers()["content-type"]).toContain("xml");
  expect(await sitemap.text()).not.toMatch(/\/(app|login|signup)</);
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /app",
  );
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    /\/icon.svg/,
  );
  const preview = page.getByRole("region", {
    name: "Illustrated product preview",
  });
  await expect(preview.getByText("Start the development server")).toBeVisible();
  const violations = (await new AxeBuilder({ page }).analyze()).violations;
  expect(
    violations.map((issue) => ({
      id: issue.id,
      targets: issue.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
  await page.getByRole("link", { name: "Explore the product" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});
