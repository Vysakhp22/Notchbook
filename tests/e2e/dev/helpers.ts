import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, type Page } from "@playwright/test";
import { getDevEnvironment } from "../dev-environment";

export const authPath = "playwright/.auth/user-a.json";
export const accountBPath = "playwright/.auth/user-b.json";

export function createTestClient() {
  const env = getDevEnvironment();
  return createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function signInApi(index: 0 | 1) {
  const env = getDevEnvironment();
  const client = createTestClient();
  const response = await client.auth.signInWithPassword(env.accounts[index]);
  if (!response.data.user)
    throw new Error(
      `DEV account ${index === 0 ? "A" : "B"} could not sign in (${response.error?.code ?? "unknown"}).`,
    );
  return { client, ownerId: response.data.user.id };
}

export async function fillCredentials(
  page: Page,
  account: { email: string; password: string },
) {
  try {
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password", { exact: true }).fill(account.password);
  } catch {
    throw new Error("Could not fill the DEV sign-in form.");
  }
}

export async function signInBrowser(
  page: Page,
  account: { email: string; password: string },
) {
  await page.goto("/login");
  await fillCredentials(page, account);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });
  await expect(
    page.getByRole("heading", { name: "Find what you saved.", exact: true }),
  ).toBeVisible();
}

export function toast(page: Page, text: string) {
  return page
    .getByRole("region", { name: /^Notifications/ })
    .getByText(text, { exact: true });
}

export async function expectAccessible(page: Page) {
  const findings = await new AxeBuilder({ page }).analyze();
  expect(
    findings.violations.flatMap((rule) =>
      rule.nodes.map((node) => ({
        rule: rule.id,
        target: node.target,
        details: node.failureSummary,
      })),
    ),
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
