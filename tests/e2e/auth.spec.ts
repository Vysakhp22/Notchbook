import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("validates UI-only login, signup, and reset without transmitting credentials", async ({
  page,
}) => {
  const submissions: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") submissions.push(request.url());
  });
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(
    "Enter a valid email address.",
  );
  await page.getByLabel("Email").fill("demo@example.com");
  await page.getByLabel("Password", { exact: true }).fill("example password");
  await page.getByLabel("Password", { exact: true }).press("Enter");
  await expect(page.getByRole("status")).toContainText("Your form is valid");
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("");
  await page.getByRole("button", { name: "Continue with GitHub" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Continue with GitHub will be available",
  );

  await page.getByRole("link", { name: "Sign up", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sign up" })).toBeVisible();
  await page.getByLabel("Email").fill("demo@example.com");
  await page.getByLabel("Password", { exact: true }).fill("example password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Account creation will be available",
  );

  await page.getByRole("link", { name: "Log in", exact: true }).click();
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(
    page.getByRole("heading", { name: "Forgot password" }),
  ).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).toHaveCount(0);
  await page.getByLabel("Email").fill("demo@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Reset emails will be available",
  );
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map(
      (rule) => rule.id,
    ),
  ).toEqual([]);
  expect(submissions).toEqual([]);
});
