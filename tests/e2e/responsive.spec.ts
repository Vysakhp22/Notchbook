import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const screens = [
  { name: "landing", route: "/", heading: "Find it before your flow breaks." },
  { name: "login", route: "/login", heading: "Log in" },
  { name: "signup", route: "/signup", heading: "Sign up" },
  {
    name: "forgot-password",
    route: "/forgot-password",
    heading: "Forgot password",
  },
  { name: "home", route: "/app", heading: "Find what you saved." },
  { name: "add-command", route: "/app/items/new", heading: "Add command" },
  {
    name: "edit-item",
    route: "/app/items/restart-api/edit",
    heading: "Edit command",
  },
  { name: "collection", route: "/app/collections/devops", heading: "DevOps" },
  { name: "tag", route: "/app/tags/docker", heading: "docker" },
  {
    name: "not-found",
    route: "/this-page-does-not-exist",
    heading: "Page not found",
    status: 404,
  },
] as const;
const themes = ["dark", "light"] as const;
const widths = [390, 768, 1024, 1440] as const;

async function verifyLayout(page: Page) {
  const overflow = await page.evaluate(() => {
    if (document.documentElement.scrollWidth > innerWidth) return "document";
    return (
      [
        ...document.querySelectorAll<HTMLElement>(
          "main, header, nav, button, a, input, textarea, select, [role=dialog]",
        ),
      ]
        .filter(
          (element) =>
            !element.classList.contains("sr-only") &&
            element.getClientRects().length > 0,
        )
        .find((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 1 && (box.right > innerWidth + 1 || box.left < -1);
        })
        ?.outerHTML.slice(0, 240) ?? ""
    );
  });
  expect(overflow).toBe("");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map((violation) => ({
      rule: violation.id,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        reason: node.failureSummary,
      })),
    })),
  ).toEqual([]);
}

for (const width of widths) {
  for (const theme of themes) {
    test.describe(`${width}px ${theme}`, () => {
      test.use({
        viewport: { width, height: width === 390 ? 844 : 1024 },
        reducedMotion: "reduce",
      });

      test.beforeEach(async ({ page }) => {
        await page.addInitScript(
          (selected) => localStorage.setItem("theme", selected),
          theme,
        );
      });

      for (const screen of screens) {
        test(screen.name, async ({ page }, info) => {
          const consoleErrors: string[] = [];
          const expectedStatus = "status" in screen ? screen.status : 200;
          page.on("pageerror", (error) => consoleErrors.push(error.message));
          page.on("console", (message) => {
            if (message.type() !== "error") return;
            const expected404 =
              expectedStatus === 404 &&
              message.location().url.endsWith(screen.route) &&
              message.text().includes("404 (Not Found)");
            if (!expected404) consoleErrors.push(message.text());
          });
          const response = await page.goto(screen.route);
          expect(response?.status()).toBe(expectedStatus);
          await expect(page.locator("html")).toHaveClass(new RegExp(theme));
          await expect(
            page.getByRole("heading", {
              name: screen.heading,
              level: 1,
              exact: true,
            }),
          ).toBeVisible();
          await verifyLayout(page);
          await page.screenshot({
            path: info.outputPath(`${screen.name}.png`),
            fullPage: true,
          });
          expect(consoleErrors).toEqual([]);
        });
      }

      test("empty library", async ({ page }, info) => {
        await page.addInitScript(() =>
          localStorage.setItem("notchbook:v1:items", "[]"),
        );
        await page.goto("/app");
        await expect(
          page.getByRole("heading", { name: "Nothing saved here yet" }),
        ).toBeVisible();
        await verifyLayout(page);
        await page.screenshot({
          path: info.outputPath("empty-library.png"),
          fullPage: true,
        });
      });

      test("item form variants", async ({ page }, info) => {
        await page.goto("/app/items/new");
        for (const type of ["Snippet", "Note", "Link", "Skill"]) {
          await page.getByRole("button", { name: type, exact: true }).click();
          await expect(
            page.getByRole("heading", { name: `Add ${type.toLowerCase()}` }),
          ).toBeVisible();
          await verifyLayout(page);
          await page.screenshot({
            path: info.outputPath(`add-${type.toLowerCase()}.png`),
            fullPage: true,
          });
        }
      });

      test("search dialog", async ({ page }, info) => {
        await page.goto("/app");
        await page
          .getByRole("button", { name: /search (commands|notchbook)/i })
          .click();
        const dialog = page.getByRole("dialog", { name: "Search Notchbook" });
        await expect(dialog.getByRole("option")).toHaveCount(5);
        await verifyLayout(page);
        await page.screenshot({
          path: info.outputPath("search.png"),
          fullPage: true,
        });
        await dialog.getByRole("combobox").fill("no fixture matches this");
        await expect(dialog.getByRole("status")).toContainText("No results");
        await verifyLayout(page);
        await page.screenshot({
          path: info.outputPath("search-empty.png"),
          fullPage: true,
        });
      });
    });
  }
}

test("copies a command and persists the favorite state", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/app");
  const command = page
    .getByRole("article")
    .filter({ hasText: "Restart the API container" });
  await command.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(
    command.getByRole("button", { name: "Copied", exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "docker restart staging-api",
  );
  await command.getByRole("button", { name: /Saved to favorites/ }).click();
  await page.reload();
  await expect(
    command.getByRole("button", { name: /Save to favorites/ }),
  ).toHaveAttribute("aria-pressed", "false");
});
