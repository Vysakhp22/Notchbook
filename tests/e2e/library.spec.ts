import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const width of [390, 768, 1024, 1440]) {
  test(`Home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/app");
    await expect(
      page.getByRole("heading", { name: "Find what you saved." }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Favorites" }).last(),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Recently used" }),
    ).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    expect(overflow).toBe(false);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    const drawer = page.getByRole("button", { name: "Open navigation" });
    if (width < 1024) await drawer.click();
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    if (width < 1024) await page.keyboard.press("Escape");
    await expect(page.locator("html")).toHaveClass(/light/);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: "Notes", exact: true }).click();
    await expect(
      page.getByRole("link", { name: "Release checklist" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Restart the API container" }),
    ).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
