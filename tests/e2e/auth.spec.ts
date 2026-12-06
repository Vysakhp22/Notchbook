import { expect, test } from "@playwright/test";

test("rejects invalid signup and empty login fields locally", async ({
  page,
}) => {
  let posts = 0;
  page.on("request", (request) => {
    if (request.method() === "POST") posts += 1;
  });
  await page.goto("/signup");
  await page.getByLabel("Email").fill("invalid-email");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(
    /valid email/,
  );
  await expect(
    page.getByLabel("Password", { exact: true }),
  ).toHaveAccessibleDescription(/at least/);
  await page.getByRole("link", { name: "Log in", exact: true }).click();
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(
    /valid email/,
  );
  expect(posts).toBe(0);
});

test("redirects signed-out library and recovery routes", async ({ page }) => {
  for (const path of ["/app", "/app/items/new", "/app/settings"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
  await page.goto("/reset-password");
  await expect(page).toHaveURL(/\/forgot-password$/);
});
