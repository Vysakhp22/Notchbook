import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { collections, items, tags } from "../../../tests/fixtures/library";
import type { Item } from "@/domain/schemas";
import { notify } from "@/lib/notify";
import { CollectionDialog } from "./collection-dialog";
import { ItemForm } from "./item-form";
import { ScopedLibrary } from "./scoped-library";

const repository = {
  save: vi.fn(),
  saveCollection: vi.fn(),
  moveToCollection: vi.fn(),
};
const library = { items, collections, tags };
const useLibrary = vi.fn(() => ({ library, repository }));

vi.mock("./repository-provider", () => ({
  useLibrary: () => useLibrary(),
  useRepository: () => repository,
}));
vi.mock("./search-provider", () => ({
  useOpenSearch: () => vi.fn(),
  useSearchNavigationGuard: () => () => () => undefined,
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/app/unsorted",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/lib/notify", () => ({
  notify: { success: vi.fn(), error: vi.fn() },
}));

beforeEach(() => {
  vi.clearAllMocks();
  useLibrary.mockReturnValue({ library, repository });
});

it("saves an item without a collection when the user has none", async () => {
  useLibrary.mockReturnValue({
    library: { ...library, collections: [] },
    repository,
  });
  repository.save.mockResolvedValue(items[0]);
  const user = userEvent.setup();
  render(<ItemForm />);
  expect(
    screen.getByLabelText("Collection", { exact: true }),
  ).toHaveDisplayValue("No collection");
  expect(screen.getByText("No collections yet")).toBeVisible();
  await user.type(
    screen.getByLabelText("Title", { exact: true }),
    "Run checks",
  );
  await user.type(
    screen.getByLabelText("Command", { exact: true }),
    "npm test",
  );
  await user.click(screen.getByRole("button", { name: "Save command" }));
  expect(repository.save).toHaveBeenCalledWith(
    expect.objectContaining({ title: "Run checks", collectionId: "" }),
    undefined,
  );
});

it("creates and selects a trimmed collection while keeping the item draft", async () => {
  const created = { id: "new-collection", name: "My collection" };
  repository.saveCollection.mockImplementation(async () => {
    useLibrary.mockReturnValue({
      library: { ...library, collections: [...collections, created] },
      repository,
    });
    return created;
  });
  const user = userEvent.setup();
  render(<ItemForm />);
  const title = screen.getByLabelText("Title", { exact: true });
  await user.type(title, "Keep this title");
  const trigger = screen.getByRole("button", { name: "Create collection" });
  await user.click(trigger);
  const name = screen.getByLabelText("Collection name");
  expect(name).toHaveFocus();
  await user.type(name, "  My collection  {Enter}");
  expect(repository.saveCollection).toHaveBeenCalledWith(
    "My collection",
    undefined,
  );
  expect(repository.save).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(
    screen.getByLabelText("Collection", { exact: true }),
  ).toHaveDisplayValue(created.name);
  expect(title).toHaveValue("Keep this title");
  expect(notify.success).toHaveBeenCalledWith("Collection created");
});

it("keeps the shared dialog open and explains a duplicate name", async () => {
  repository.saveCollection.mockRejectedValue(
    Object.assign(new Error("unique constraint"), { code: "23505" }),
  );
  const user = userEvent.setup();
  render(<CollectionDialog iconOnly />);
  const trigger = screen.getByRole("button", { name: "Create collection" });
  await user.click(trigger);
  const name = screen.getByLabelText("Collection name");
  await user.type(name, "dEvOpS{Enter}");
  expect(name).toHaveAccessibleDescription(
    "You already have a collection with that name.",
  );
  expect(name).toHaveFocus();
  expect(notify.success).not.toHaveBeenCalled();
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
});

it("shows only unassigned cards in Unsorted and updates the empty state and count", () => {
  const unsorted: Item = { ...items[0], collectionId: "" };
  useLibrary.mockReturnValue({
    library: { ...library, items: [unsorted, items[1]] },
    repository,
  });
  const { rerender } = render(<ScopedLibrary scope="unsorted" />);
  expect(screen.getByRole("link", { name: "Unsorted 1" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const card = screen.getByRole("article");
  expect(within(card).getByText(unsorted.title)).toBeVisible();
  expect(within(card).queryByText("No collection")).not.toBeInTheDocument();
  useLibrary.mockReturnValue({
    library: { ...library, items: [items[0]] },
    repository,
  });
  rerender(<ScopedLibrary scope="unsorted" />);
  expect(
    screen.getByRole("heading", { name: "Everything is organized" }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "Unsorted 0" })).toBeVisible();
});

it("moves an edited item to Unsorted without saving the rest of the draft", async () => {
  repository.moveToCollection.mockResolvedValue(undefined);
  const user = userEvent.setup();
  render(<ItemForm item={items[0]} />);
  const title = screen.getByLabelText("Title", { exact: true });
  await user.clear(title);
  await user.type(title, "Keep this edit");
  await user.click(screen.getByRole("button", { name: "Move to collection" }));
  await user.click(
    screen.getByRole("menuitemradio", { name: "No collection" }),
  );
  expect(repository.moveToCollection).toHaveBeenCalledWith(items[0].id, "");
  expect(notify.success).toHaveBeenCalledWith("Moved to Unsorted");
  expect(
    screen.getByLabelText("Collection", { exact: true }),
  ).toHaveDisplayValue("No collection");
  expect(title).toHaveValue("Keep this edit");
  expect(repository.save).not.toHaveBeenCalled();
});
