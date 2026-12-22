import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Menu } from "./index";

function createItems() {
  return [
    { label: "Rename", value: "rename", onItemSelect: vi.fn() },
    { label: "Duplicate", value: "duplicate" },
    {
      label: "More",
      value: "more",
      options: [{ label: "Archive", value: "archive" }],
    },
  ];
}

describe("Menu Tests", () => {
  it("renders the items when open", () => {
    render(<Menu items={createItems()} open />);

    expect(screen.getByText("Rename")).toBeInTheDocument();
    expect(screen.getByText("Duplicate")).toBeInTheDocument();
    expect(screen.getByText("More")).toBeInTheDocument();
  });

  it("renders nothing when closed", () => {
    render(<Menu items={createItems()} open={false} />);

    expect(screen.queryByText("Rename")).not.toBeInTheDocument();
  });

  it("selects a leaf item", async () => {
    const user = userEvent.setup();
    const items = createItems();
    const handleSelect = vi.fn();

    render(<Menu items={items} open onSelect={handleSelect} />);

    await user.click(screen.getByText("Rename"));

    expect(items[0].onItemSelect).toHaveBeenCalledTimes(1);
    expect(handleSelect).toHaveBeenCalledWith(items[0]);
  });

  it("focuses the first item and supports keyboard navigation", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(<Menu items={createItems()} open onClose={handleClose} />);

    const firstItem = screen.getByText("Rename").closest("div[role]");
    const secondItem = screen.getByText("Duplicate").closest("div[role]");

    await waitFor(() => {
      expect(firstItem).toHaveFocus();
    });

    await user.keyboard("{ArrowDown}");
    expect(secondItem).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("opens a submenu for items with children", async () => {
    const user = userEvent.setup();

    render(<Menu items={createItems()} open />);

    expect(screen.queryByText("Archive")).not.toBeInTheDocument();

    await user.click(screen.getByText("More"));

    expect(await screen.findByText("Archive")).toBeInTheDocument();
  });
});
