import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { accountBPath, expectAccessible, signInApi, toast } from "./helpers";

async function capture(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path, animations: "disabled" });
  await info.attach(name, { path, contentType: "image/png" });
}

test("creates optional collections, moves items in place, and restores a deleted collection", async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.setTimeout(120_000);
  const { client, ownerId } = await signInApi(0);
  const marker = `e2e-collections-${randomUUID().slice(0, 8)}`;
  const title = `${marker} note`;
  const tag = marker;
  const name = `${marker} folder`;
  const browserErrors: string[] = [];
  page.on("pageerror", () => browserErrors.push("page error"));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push("console error");
  });
  const collectionInput = page.getByRole("combobox", {
    name: "Collection",
    exact: true,
  });
  const noteLink = page.getByRole("link", { name: title, exact: true });
  const unsortedLink = page.getByRole("link", { name: /^Unsorted/ });
  const collectionLink = page.getByRole("link", { name: new RegExp(name) });

  try {
    const bContext = await browser.newContext({
      baseURL,
      storageState: accountBPath,
      viewport: { width: 390, height: 844 },
      colorScheme: "light",
    });
    try {
      const b = await bContext.newPage();
      await b.goto("/app/items/new");
      const select = b.getByRole("combobox", {
        name: "Collection",
        exact: true,
      });
      await expect(select).toHaveValue("");
      if ((await select.locator("option").count()) === 1) {
        await expect(b.getByText("No collections yet")).toBeVisible();
        await capture(b, info, "form-without-collections");
      }
    } finally {
      await bContext.close();
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/items/new");
    await expect(collectionInput).toHaveValue("");
    await page.getByRole("button", { name: "Note", exact: true }).click();
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page
      .getByLabel("Note", { exact: true })
      .fill("Review the release checklist.");
    await page.getByLabel("Tags").fill(tag);

    const plus = page.getByRole("button", { name: "Create collection" });
    await plus.press("Enter");
    const collectionName = page.getByLabel("Collection name");
    await expect(collectionName).toBeFocused();
    await expectAccessible(page);
    await capture(page, info, "create-collection-dialog");
    await collectionName.fill(`  ${name}  `);
    await collectionName.press("Enter");
    await expect(toast(page, "Collection created")).toBeVisible();
    await expect(collectionInput.locator("option:checked")).toHaveText(name);
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(title);
    await expect(page.getByLabel("Tags")).toHaveValue(tag);
    await capture(page, info, "form-with-collections");

    await plus.press("Enter");
    await collectionName.fill(name.toUpperCase());
    await collectionName.press("Enter");
    await expect(collectionName).toHaveAccessibleDescription(
      "You already have a collection with that name.",
    );
    await page.keyboard.press("Escape");
    await expect(plus).toBeFocused();
    await expect(
      collectionInput.locator("option").filter({ hasText: name }),
    ).toHaveCount(1);
    await collectionInput.selectOption("");
    await page.getByRole("button", { name: "Save note" }).press("Enter");
    await expect(toast(page, "Item created.")).toBeVisible();
    await expect(noteLink).toBeVisible();
    const editPath = await noteLink.getAttribute("href");
    if (!editPath) throw new Error("The saved item has no edit link.");
    await page.setViewportSize({ width: 1440, height: 900 });
    const card = page.getByRole("article").filter({ has: noteLink });
    await card.getByRole("button", { name: /Save to favorites/ }).click();
    await expect(toast(page, "Added to favorites.")).toBeVisible();
    for (const linkName of ["Favorites", "Recently used", tag]) {
      await page.getByRole("link", { name: linkName, exact: true }).click();
      await expect(noteLink).toBeVisible();
    }
    await page.keyboard.press("Control+k");
    const search = page.getByRole("dialog", { name: "Search Notchbook" });
    await search.getByRole("combobox").fill(title);
    await expect(
      search.getByRole("option", { name: new RegExp(title) }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(collectionLink).toHaveText(`${name} 0`);
    await collectionLink.click();
    await expect(noteLink).toHaveCount(0);
    await unsortedLink.click();
    await expect(noteLink).toBeVisible();
    await expect(unsortedLink).toHaveAttribute("aria-current", "page");
    await capture(page, info, "unsorted-view");

    await card
      .getByRole("button", { name: `Actions for ${title}` })
      .press("Enter");
    await page
      .getByRole("menuitem", { name: "Move to collection" })
      .press("ArrowRight");
    await page.getByRole("menuitemradio", { name }).press("Enter");
    await expect(noteLink).toHaveCount(0);
    await expect(toast(page, `Moved to ${name}`)).toBeVisible();
    await expect(collectionLink).toHaveText(`${name} 1`);
    await collectionLink.click();
    await expect(noteLink).toBeVisible();
    await expect(card.getByText(name, { exact: true })).toBeVisible();

    await noteLink.click();
    await page
      .getByRole("button", { name: "Move to collection" })
      .press("Enter");
    await page
      .getByRole("menuitemradio", { name: "No collection" })
      .press("Enter");
    await expect(toast(page, "Moved to Unsorted")).toBeVisible();
    await expect(collectionInput).toHaveValue("");
    await page
      .getByRole("button", { name: "Move to collection" })
      .press("Enter");
    await page.getByRole("menuitemradio", { name }).press("Enter");
    await expect(collectionInput.locator("option:checked")).toHaveText(name);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(toast(page, "Item updated.")).toBeVisible();

    const collectionPath = await client
      .from("collections")
      .select("id")
      .eq("owner_id", ownerId)
      .eq("name", name)
      .single();
    const collectionId = collectionPath.data?.id;
    if (!collectionId) throw new Error("The created collection was not saved.");
    await page.goto(`/app/collections/${collectionId}`);
    await page
      .getByRole("button", { name: "Delete collection", exact: true })
      .click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Delete collection", exact: true })
      .click();
    const deletion = "Collection deleted. Its items are now in Unsorted.";
    await expect(toast(page, deletion)).toBeVisible();
    await unsortedLink.click();
    await expect(noteLink).toBeVisible();
    await expect(collectionLink).toHaveCount(0);
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    await expect(toast(page, "Collection restored.")).toBeVisible();
    await expect(noteLink).toHaveCount(0);
    await expect(collectionLink).toHaveText(`${name} 1`);
    await collectionLink.click();
    await expect(noteLink).toBeVisible();
    expect(browserErrors).toEqual([]);
  } finally {
    for (const [table, field, value] of [
      ["items", "title", title],
      ["collections", "name", name],
      ["tags", "name", tag],
    ]) {
      const result = await client
        .from(table)
        .delete()
        .eq("owner_id", ownerId)
        .eq(field, value);
      expect(result.error, `Cleanup for ${table}`).toBeNull();
    }
  }
});
