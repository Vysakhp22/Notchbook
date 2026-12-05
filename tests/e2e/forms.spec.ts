import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("validates a URL, creates an item by keyboard, and persists edits", async ({
  page,
}) => {
  await page.goto("/app/items/new");
  await expect(
    page.getByRole("heading", { name: "Add command" }),
  ).toBeVisible();
  await expect(page.getByLabel("Title")).toBeFocused();
  await page.getByRole("button", { name: "Link", exact: true }).click();
  const url = page.getByLabel("URL", { exact: true });
  await expect(url).toBeFocused();
  await url.fill("javascript:alert(1)");
  await page.getByLabel("Title", { exact: true }).fill("My reference link");
  await page.getByRole("button", { name: "Save link" }).click();
  await expect(url).toHaveAttribute("aria-invalid", "true");
  await expect(url).toHaveAccessibleDescription(/starting with http/);
  await url.fill("https://github.com/vercel/next.js");
  await expect(page.getByText("vercel/next.js", { exact: true })).toBeVisible();
  await page.getByLabel("Collection").selectOption("reading-list");
  await page.getByLabel("Tags").fill("my-tag, documentation");
  await page.getByLabel("Tags").press("Enter");
  await expect(page).toHaveURL(/\/app$/);
  const saved = page.getByRole("link", { name: "My reference link" });
  await expect(saved).toBeVisible();
  await saved.click();
  await expect(page.getByRole("heading", { name: "Edit link" })).toBeVisible();
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    "My reference link",
  );
  await page.getByLabel("Title", { exact: true }).fill("Updated reference");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/app$/);
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Updated reference" }),
  ).toBeVisible();
});

test("changes form fields for all five types and has accessible controls", async ({
  page,
}) => {
  await page.goto("/app/items/new");
  for (const [type, field] of [
    ["Command", "Command"],
    ["Snippet", "Language"],
    ["Note", "Note"],
    ["Link", "URL"],
    ["Skill", "Status"],
  ]) {
    await page.getByRole("button", { name: type, exact: true }).click();
    await expect(
      page.getByRole("heading", { name: `Add ${type.toLowerCase()}` }),
    ).toBeVisible();
    await expect(page.getByLabel(field, { exact: true })).toBeVisible();
    const findings = (await new AxeBuilder({ page }).analyze()).violations;
    expect(findings.map((issue) => issue.id)).toEqual([]);
  }
});

test("opens an item with Ctrl+K and Enter from another app route", async ({
  page,
}) => {
  await page.goto("/app/items/new");
  await expect(page.getByLabel("Title")).toBeFocused();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search Notchbook" });
  const input = dialog.getByRole("combobox");
  await input.fill("restart");
  await expect(dialog.getByRole("option")).toContainText(
    "Restart the API container",
  );
  await input.press("Enter");
  await expect(page).toHaveURL(/\/items\/restart-api\/edit$/);
  await expect(page.getByLabel("Title")).toHaveValue(
    "Restart the API container",
  );
});
