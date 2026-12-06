import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { getDevEnvironment } from "../dev-environment";
import { accountBPath, fillCredentials, signInApi } from "./helpers";

const cases = [
  { type: "Command", fields: { Command: "docker compose ps" } },
  {
    type: "Snippet",
    fields: { Language: "TypeScript", Snippet: "const ready = true;" },
  },
  { type: "Note", fields: { Note: "Verify the deployment." } },
  { type: "Link", fields: { URL: "https://github.com/supabase/supabase" } },
  { type: "Skill", fields: {} },
] as const;

function toast(page: Page, text: string) {
  return page
    .getByRole("region", { name: /^Notifications/ })
    .getByText(text, { exact: true });
}

async function expectAccessible(page: Page) {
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

test("keeps sidebar actions accessible across themes and viewport sizes", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const browserProblems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      browserProblems.push(message.type());
    }
  });
  page.on("pageerror", () => browserProblems.push("exception"));

  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const theme of ["dark", "light"]) {
      await page.goto("/app?view=favorites");
      const trigger = page.getByRole("button", { name: "Open navigation" });
      const mobile = width < 1024;
      const sidebar = page.getByRole("complementary");
      if (mobile) {
        await trigger.press("Enter");
        await expect(
          page.getByRole("dialog", { name: "Workspace navigation" }),
        ).toBeVisible();
      }

      const themeSwitch = sidebar.getByRole("button", {
        name: `Switch to ${theme} theme`,
      });
      if (await themeSwitch.isVisible()) await themeSwitch.press("Enter");
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await expect(
        sidebar.getByRole("link", { name: "Favorites" }),
      ).toHaveAttribute("aria-current", "page");
      const addItem = sidebar.getByRole("link", { name: "Add item" });
      await expect(addItem).toHaveAttribute("href", "/app/items/new");
      const labelOffset = await addItem
        .getByText("Add item", { exact: true })
        .evaluate((label) => {
          const labelBounds = label.getBoundingClientRect();
          const buttonBounds = label.closest("a")!.getBoundingClientRect();
          return Math.abs(
            labelBounds.left +
              labelBounds.width / 2 -
              (buttonBounds.left + buttonBounds.width / 2),
          );
        });
      expect(labelOffset).toBeLessThan(1);
      const account = sidebar.locator("summary").filter({ hasText: "Account" });
      await account.press("Enter");
      await expect(
        sidebar.getByRole("link", { name: "Settings" }),
      ).toBeVisible();
      await expect(
        sidebar.getByRole("button", { name: "Sign out", exact: true }),
      ).toBeVisible();
      await expectAccessible(page);
      await account.press("Enter");

      const newCollection = sidebar.getByRole("button", {
        name: "New collection",
      });
      await newCollection.press("Enter");
      await expect(page.getByLabel("Collection name")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(newCollection).toBeFocused();

      if (mobile) {
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
        await trigger.press("Enter");
      }
      await addItem.press("Enter");
      await expect(page).toHaveURL(/\/app\/items\/new$/);
      await expect(
        page.getByRole("dialog", { name: "Workspace navigation" }),
      ).toHaveCount(0);
    }
  }
  expect(browserProblems).toEqual([]);
});

test("renders empty views for an unused DEV library", async ({
  browser,
  baseURL,
}) => {
  const { client, ownerId } = await signInApi(1);
  const existing = await client
    .from("library_items")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", ownerId);
  expect(existing.error).toBeNull();
  test.skip(
    Boolean(existing.count),
    "The second DEV account already has saved items.",
  );
  const context = await browser.newContext({
    baseURL,
    storageState: accountBPath,
  });
  try {
    const page = await context.newPage();
    for (const [path, title] of [
      ["/app", "Nothing saved here yet"],
      ["/app?view=favorites", "No favorites yet"],
      ["/app?view=recent", "No recent items yet"],
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }
    await page.keyboard.press("Control+k");
    await expect(
      page.getByRole("dialog").getByText(/No results/),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test("existing sessions redirect from auth routes; logout, wrong password, duplicate signup and recovery", async ({
  page,
  browser,
  baseURL,
}) => {
  for (const path of ["/login", "/signup"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/app$/);
  }

  const context = await browser.newContext({
    baseURL,
    storageState: accountBPath,
  });
  try {
    const signedIn = await context.newPage();
    await signedIn.goto("/app/settings");
    await signedIn
      .getByRole("button", { name: "Sign out", exact: true })
      .last()
      .click();
    await expect(signedIn).toHaveURL(/\/login$/);
    await expect(toast(signedIn, "Signed out.")).toBeVisible();
    await signedIn.goto("/app");
    await expect(signedIn).toHaveURL(/\/login$/);

    const { accounts } = getDevEnvironment();
    await fillCredentials(signedIn, {
      email: accounts[1].email,
      password: "intentionally incorrect E2E password",
    });
    await signedIn.getByRole("button", { name: "Log in", exact: true }).click();
    await expect(
      toast(
        signedIn,
        "Could not sign in. Check your email and password and try again.",
      ),
    ).toBeVisible();
    await signedIn.goto("/signup");
    await fillCredentials(signedIn, accounts[1]);
    await signedIn.getByRole("button", { name: "Create account" }).click();
    await expect(signedIn).toHaveURL(/\/signup$/);
    await expect(
      signedIn.getByRole("region", { name: /^Notifications/ }),
    ).toContainText(/confirmation link|Could not create an account/);

    await signedIn.goto("/forgot-password");
    try {
      await signedIn.getByLabel("Email").fill(accounts[1].email);
    } catch {
      throw new Error("Could not fill the DEV recovery form.");
    }
    await signedIn.getByRole("button", { name: "Send reset link" }).click();
    await expect(
      toast(
        signedIn,
        "If that email is registered, a reset link will arrive shortly. Open it in this browser.",
      ),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test("handles five item types, collection moves, tags, search, copy, and delete undo", async ({
  page,
  context,
}) => {
  test.setTimeout(240_000);
  const { client, ownerId } = await signInApi(0);
  const prefix = `e2e-${randomUUID().slice(0, 8)}`;
  const collection = `${prefix} collection`;
  const renamed = `${prefix} renamed`;
  const tag = `${prefix}-dock`;
  const paths = [
    "/app",
    "/app?view=favorites",
    "/app?view=recent",
    "/app/settings",
    "/app/items/new",
  ];
  const allow = new Set([
    "http://127.0.0.1:4173",
    new URL(getDevEnvironment().url).origin,
  ]);
  const warnings: string[] = [];
  const failed: number[] = [];
  const unexpected: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning")
      warnings.push(message.type());
  });
  page.on("pageerror", () => warnings.push("exception"));
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (["http:", "https:"].includes(url.protocol) && !allow.has(url.origin))
      unexpected.push(url.origin);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) failed.push(response.status());
  });

  try {
    await page.goto("/app");
    await page.getByRole("button", { name: "New collection" }).click();
    await page.getByLabel("Collection name").fill(collection);
    await page.getByRole("button", { name: "Save collection" }).click();
    await expect(toast(page, "Collection created.")).toBeVisible();
    const collectionURL = await page
      .getByRole("link", { name: collection, exact: true })
      .getAttribute("href");
    if (!collectionURL) throw new Error("Collection route was not rendered.");
    paths.push(collectionURL);
    await page.goto(collectionURL);
    await expect(
      page.getByRole("heading", { name: "No matching items" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Rename collection" }).click();
    await page.getByLabel("Collection name").fill(renamed);
    await page.getByRole("button", { name: "Save collection" }).click();
    await expect(toast(page, "Collection renamed.")).toBeVisible();

    const editPaths = new Map<string, string>();
    for (const { type, fields } of cases) {
      await page.goto("/app/items/new");
      await page
        .getByRole("group", { name: "Item type" })
        .getByRole("button", { name: type, exact: true })
        .click();
      const title = `${prefix} ${type}`;
      await page.getByLabel("Title", { exact: true }).fill(title);
      for (const [label, value] of Object.entries(fields)) {
        await page.getByLabel(label, { exact: true }).fill(value);
      }
      if (type === "Link") {
        await page
          .getByLabel("URL", { exact: true })
          .fill("javascript:alert(1)");
        await page
          .getByRole("button", { name: "Save link", exact: true })
          .click();
        await expect(
          page.getByLabel("URL", { exact: true }),
        ).toHaveAccessibleDescription(/http/);
        await page
          .getByLabel("URL", { exact: true })
          .fill("https://github.com/supabase/supabase");
        await expect(
          page.getByText("supabase/supabase", { exact: true }),
        ).toBeVisible();
      }
      if (type === "Command")
        await page.getByLabel("Tags").fill(`${tag}, ${tag.toUpperCase()}`);
      await page
        .getByRole("button", {
          name: `Save ${type.toLowerCase()}`,
          exact: true,
        })
        .click();
      await expect(page).toHaveURL(/\/app$/);
      await expect(toast(page, "Item created.")).toBeVisible();
      const href = await page
        .getByRole("link", { name: title, exact: true })
        .getAttribute("href");
      if (!href) throw new Error("Item edit route was not rendered.");
      editPaths.set(type, href);
    }

    const commandPath = editPaths.get("Command");
    if (!commandPath) throw new Error("Command edit route is missing.");
    paths.push(commandPath, `/app/tags/${tag}`);
    await page.goto(commandPath);
    await page
      .getByLabel("Collection", { exact: true })
      .selectOption({ label: renamed });
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\/app$/);
    await page.goto(collectionURL);
    const card = page
      .getByRole("article")
      .filter({ hasText: `${prefix} Command` });
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: /Save to favorites/ }).click();
    await expect(toast(page, "Added to favorites.")).toBeVisible();
    await page.goto("/app?view=favorites");
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: /Saved to favorites/ }).click();
    await expect(toast(page, "Removed from favorites.")).toBeVisible();

    await page.goto(`/app/tags/${tag}`);
    await expect(card).toBeVisible();
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await card.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(toast(page, "Copied to clipboard.")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "docker compose ps",
    );

    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search Notchbook" });
    const input = dialog.getByRole("combobox");
    const commandResult = dialog.getByRole("option", {
      name: new RegExp(`${prefix} Command`),
    });
    for (const query of ["dock", "docer", tag]) {
      const search = page.waitForResponse((response) => {
        const request = response.request();
        return (
          new URL(response.url()).pathname.endsWith(
            "/rpc/find_library_items",
          ) &&
          request.postDataJSON()?.term === query &&
          response.ok()
        );
      });
      await input.fill(query);
      await search;
      await expect(commandResult).toBeVisible();
    }
    await dialog.getByRole("button", { name: "Links", exact: true }).click();
    await expect(commandResult).toHaveCount(0);
    await dialog.getByRole("button", { name: "Commands", exact: true }).click();
    await expect(commandResult).toBeVisible();
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${commandPath}$`));

    for (const width of [390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ["light", "dark"]) {
        await page.evaluate(
          (mode) => localStorage.setItem("theme", mode),
          theme,
        );
        for (const path of paths) {
          await page.goto(path);
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
          await expect(page.locator("html")).toHaveClass(new RegExp(theme));
          await expectAccessible(page);
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto("/app");
    await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(
      page.getByRole("dialog").getByRole("link", { name: renamed }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const [type, path] of editPaths) {
      await page.goto(path);
      const title = `${prefix} ${type} revised`;
      await page.getByLabel("Title", { exact: true }).fill(title);
      if (type === "Command") await page.getByLabel("Tags").fill("");
      await page.getByRole("button", { name: "Save changes" }).click();
      await expect(page).toHaveURL(/\/app$/);
      await expect(toast(page, "Item updated.")).toBeVisible();
      await page.goto(path);
      await page
        .getByRole("button", { name: "Delete item", exact: true })
        .click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Delete item", exact: true })
        .click();
      await expect(page).toHaveURL(/\/app$/);
      await expect(toast(page, "Item deleted.")).toBeVisible();
      await page.getByRole("button", { name: "Undo", exact: true }).click();
      await expect(toast(page, "Item restored.")).toBeVisible();
      await expect(
        page.getByRole("link", { name: title, exact: true }),
      ).toBeVisible();
    }

    await page.goto(collectionURL);
    await page
      .getByRole("button", { name: "Delete collection", exact: true })
      .click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Delete collection", exact: true })
      .click();
    await expect(page).toHaveURL(/\/app$/);
    await expect(toast(page, "Collection deleted.")).toBeVisible();
    expect(unexpected).toEqual([]);
    expect(warnings).toEqual([]);
    expect(failed).toEqual([]);
  } finally {
    const items = await client
      .from("items")
      .select("id")
      .eq("owner_id", ownerId)
      .like("title", `${prefix} %`);
    for (const item of items.data ?? []) {
      expect(
        (
          await client
            .from("items")
            .delete()
            .eq("owner_id", ownerId)
            .eq("id", item.id)
        ).error,
      ).toBeNull();
    }
    expect(
      (
        await client
          .from("collections")
          .delete()
          .eq("owner_id", ownerId)
          .in("name", [collection, renamed])
      ).error,
    ).toBeNull();
    expect(
      (
        await client
          .from("tags")
          .delete()
          .eq("owner_id", ownerId)
          .eq("name_key", tag)
      ).error,
    ).toBeNull();
  }
});
