import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("previews search, links to the library, and serves social metadata", async ({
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
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /app",
  );
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    /\/icon.svg/,
  );
  const input = page.getByRole("searchbox");
  await input.fill("Kubernetes");
  const preview = page.getByRole("region", { name: "Product preview" });
  await expect(preview.getByText("Kubernetes networking")).toBeVisible();
  const violations = (await new AxeBuilder({ page }).analyze()).violations;
  expect(
    violations.map((issue) => ({
      id: issue.id,
      targets: issue.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
  await page.getByRole("link", { name: "Explore the product" }).click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(
    page.getByRole("heading", { name: "Find what you saved." }),
  ).toBeVisible();
});
