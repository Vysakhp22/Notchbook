import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  ["/", "Find it before your flow breaks."],
  ["/login", "Log in"],
  ["/signup", "Sign up"],
  ["/forgot-password", "Forgot password"],
];

for (const width of [390, 768, 1024, 1440]) {
  for (const theme of ["dark", "light"]) {
    for (const [path, heading] of pages) {
      test(`${path} at ${width}px in ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
          (mode) => localStorage.setItem("theme", mode),
          theme,
        );
        const browserProblems: string[] = [];
        page.on("console", (message) => {
          if (message.type() === "error" || message.type() === "warning")
            browserProblems.push(message.type());
        });
        page.on("pageerror", () => browserProblems.push("exception"));
        await page.goto(path);
        await expect(
          page.getByRole("heading", { name: heading, exact: true }),
        ).toBeVisible();
        await expect(page.locator("html")).toHaveClass(new RegExp(theme));
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        expect(
          (await new AxeBuilder({ page }).analyze()).violations.map((rule) => ({
            rule: rule.id,
            targets: rule.nodes.map((node) => node.target),
          })),
        ).toEqual([]);
        expect(browserProblems).toEqual([]);
      });
    }
  }
}
