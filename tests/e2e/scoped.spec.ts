import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("browses collection and tag routes from the sidebar", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("link", { name: "DevOps", exact: true }).click();
  await expect(page).toHaveURL(/\/app\/collections\/devops$/);
  await expect(
    page.getByRole("heading", { name: "DevOps", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Restart the API container" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Next.js repository" }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "docker", exact: true }).click();
  await expect(page).toHaveURL(/\/app\/tags\/docker$/);
  await expect(
    page.getByRole("heading", { name: "docker", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Snippets", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No matching items" }),
  ).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map(
      (rule) => rule.id,
    ),
  ).toEqual([]);
});

test("serves a real 404 for an unknown route with a working return link", async ({
  page,
}) => {
  const response = await page.goto("/missing-notebook-page");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to library" }).click();
  await expect(page).toHaveURL(/\/app$/);
});
