import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import RouteError from "./error";
import NotFound from "./not-found";
import LoadingItem from "./app/items/loading";

it("allows retrying a failed route and returning to the library", async () => {
  const reset = vi.fn();
  const { rerender } = render(<RouteError reset={reset} />);
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(reset).toHaveBeenCalledOnce();
  expect(screen.getByRole("link", { name: "Back to library" })).toHaveAttribute(
    "href",
    "/app",
  );
  rerender(<NotFound />);
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeVisible();
  rerender(<LoadingItem />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading item form");
});
