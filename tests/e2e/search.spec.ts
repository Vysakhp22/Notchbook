import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("opens search with the keyboard, filters live, and restores focus on Escape", async ({
  page,
}) => {
  await page.goto("/app");
  const trigger = page.getByRole("button", { name: /search commands/i });
  await expect(trigger).toBeVisible();
  await trigger.focus();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search Notchbook" });
  const search = dialog.getByRole("combobox");
  await expect(search).toBeFocused();
  const first = dialog.getByRole("option", {
    name: /Restart the API container/,
  });
  const second = dialog.getByRole("option", { name: /Fetch JSON safely/ });
  await expect(first).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowDown");
  await expect(second).toHaveAttribute("data-selected", "true");
  await dialog.getByRole("button", { name: "Links", exact: true }).click();
  await expect(search).toBeFocused();
  await expect(dialog.getByRole("option")).toHaveCount(2);
  await search.fill("next.js");
  await expect(dialog.getByRole("option")).toHaveCount(1);
  await expect(dialog.getByRole("option")).toContainText("Next.js repository");
  const findings = (await new AxeBuilder({ page }).analyze()).violations;
  expect(
    findings.map((issue) => ({
      id: issue.id,
      nodes: issue.nodes.map((node) => ({
        target: node.target,
        html: node.html,
        reason: node.failureSummary,
      })),
    })),
  ).toEqual([]);
  await search.fill("unknown result");
  await expect(dialog.getByRole("status")).toHaveText(/No results/);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Meta+k");
  await expect(dialog.getByRole("combobox")).toBeFocused();
});
