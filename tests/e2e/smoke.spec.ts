import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("opens Notchbook in the production build", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
