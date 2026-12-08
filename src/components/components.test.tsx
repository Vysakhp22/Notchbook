import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { collections, items, tags } from "../../tests/fixtures/library";
import { Logo } from "./app/branding";
import { FilterChips } from "./app/filter-chips";
import { CopyButton } from "./app/item-actions";
import { ItemCard, StatusBadge } from "./app/item-card";
import { MobileNavDrawer } from "./app/mobile-nav-drawer";
import { EmptyState, PageHeader } from "./app/page-parts";
import { SearchInput } from "./app/search-input";
import { Sidebar } from "./app/sidebar";
import { Button } from "./ui/button";
import { Badge, Skeleton } from "./ui/display";
import {
  fieldAccessibility,
  FormField,
  Input,
  Select,
  Textarea,
} from "./ui/fields";

describe("shared controls", () => {
  it("labels controls and connects field errors", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <FormField id="title" label="Title" error="Enter a title.">
          <Input
            id="title"
            {...fieldAccessibility("title", "Enter a title.")}
          />
        </FormField>
        <FormField id="note" label="Note">
          <Textarea id="note" />
        </FormField>
        <FormField id="status" label="Status">
          <Select id="status">
            <option>Learning</option>
            <option>Done</option>
          </Select>
        </FormField>
        <Button type="submit">Save</Button>
        <Badge>Docker</Badge>
        <Skeleton data-testid="skeleton" />
      </form>,
    );
    expect(screen.getByLabelText("Title")).toHaveAccessibleDescription(
      "Enter a title.",
    );
    expect(screen.getByLabelText("Title")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    fireEvent.change(screen.getByLabelText("Note"), {
      target: { value: "A note" },
    });
    expect(screen.getByLabelText("Note")).toHaveValue("A note");
    await userEvent.selectOptions(screen.getByLabelText("Status"), "Done");
    expect(screen.getByLabelText("Status")).toHaveValue("Done");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(screen.getByText("Docker")).toBeVisible();
    expect(screen.getByTestId("skeleton")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("exposes card state, edit links, and type-specific content", () => {
    const onFavorite = vi.fn();
    const { rerender } = render(
      <ItemCard
        item={items[0]}
        onFavorite={onFavorite}
        collections={collections}
      />,
    );
    expect(screen.getByRole("link", { name: items[0].title })).toHaveAttribute(
      "href",
      "/app/items/restart-api/edit",
    );
    expect(screen.getByText("DevOps")).toBeVisible();
    const favorite = screen.getByRole("button", { name: /favorite/i });
    expect(favorite).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(favorite);
    expect(onFavorite).toHaveBeenCalledWith(items[0].id);
    rerender(<ItemCard item={items[3]} onFavorite={onFavorite} />);
    expect(
      screen.getByRole("link", { name: "github.com/vercel/next.js" }),
    ).toHaveAttribute("rel", "noopener noreferrer");
    rerender(<StatusBadge status="done" />);
    expect(screen.getByText("Done")).toBeVisible();
  });

  it("reports clipboard success and denied access", async () => {
    const user = userEvent.setup();
    const clipboard = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    const onCopy = vi.fn();
    render(
      <>
        <CopyButton value="first" onCopy={onCopy} />
        <CopyButton value="second" label="Copy URL" />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(clipboard).toHaveBeenCalledWith("first");
    expect(onCopy).toHaveBeenCalledOnce();
    expect(await screen.findByRole("button", { name: "Copied" })).toBeVisible();
    clipboard.mockRejectedValueOnce(new Error("denied"));
    await user.click(screen.getByRole("button", { name: "Copy URL" }));
    expect(
      await screen.findByRole("button", { name: "Copy failed" }),
    ).toBeVisible();
  });

  it("uses named filter and search controls", () => {
    const onChange = vi.fn();
    const onOpen = vi.fn();
    render(
      <>
        <FilterChips value="all" onChange={onChange} />
        <SearchInput onOpen={onOpen} />
      </>,
    );
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Skills" }));
    expect(onChange).toHaveBeenCalledWith("skill");
    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("links to the public page and provides an empty-state action", () => {
    render(
      <>
        <Logo />
        <PageHeader eyebrow="Your library" title="Home" />
        <EmptyState
          title="No items yet"
          description="Save your first item."
          action
        />
      </>,
    );
    expect(screen.getByRole("link", { name: "Notchbook" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(
      screen.getByRole("heading", { name: "Home", level: 1 }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Add item" })).toHaveAttribute(
      "href",
      "/app/items/new",
    );
  });

  it("marks sidebar routes and closes the mobile dialog with Escape", async () => {
    const props = { path: "/app/tags/docker", collections, tags };
    const { rerender } = render(<Sidebar {...props} />);
    expect(screen.getByRole("link", { name: "docker" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    rerender(<MobileNavDrawer {...props} />);
    const user = userEvent.setup();
    const trigger = screen.getByRole("button", { name: "Open navigation" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Workspace navigation" });
    expect(
      within(dialog).getByRole("link", { name: "DevOps" }),
    ).toHaveAttribute("href", "/app/collections/devops");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
