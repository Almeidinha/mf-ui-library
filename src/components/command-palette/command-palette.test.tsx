import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  CommandPalette,
  type CommandPaletteItem,
  type CommandPaletteProps,
} from "./command-palette";

const items = [
  {
    id: "new-report",
    label: "New report",
    group: "Create",
    shortcut: "⌘N",
  },
  {
    id: "open-settings",
    label: "Open settings",
    description: "Workspace preferences",
    group: "Navigate",
    keywords: ["preferences"],
  },
  {
    id: "delete-workspace",
    label: "Delete workspace",
    group: "Danger",
    disabled: true,
  },
];

function setup(overrides: Partial<CommandPaletteProps> = {}) {
  const onOpenChange = vi.fn();
  const onSelect = vi.fn();

  render(
    <CommandPalette
      open
      onOpenChange={onOpenChange}
      items={items}
      onSelect={onSelect}
      {...overrides}
    />,
  );

  return { onOpenChange, onSelect, user: userEvent.setup() };
}

describe("CommandPalette", () => {
  it("renders items grouped in order", () => {
    setup();

    expect(screen.getByText("Create")).toBeInTheDocument();
    expect(screen.getByText("Navigate")).toBeInTheDocument();
    expect(screen.getByText("Danger")).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("filters items by label, description and keywords", async () => {
    const { user } = setup();
    const input = screen.getByRole("combobox", { name: "Commands" });

    await user.type(input, "preferences");

    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByText("Open settings")).toBeInTheDocument();
    expect(screen.queryByText("New report")).not.toBeInTheDocument();
  });

  it("shows the empty state when nothing matches", async () => {
    const { user } = setup();

    await user.type(screen.getByRole("combobox"), "zzz");

    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No results found.")).toBeInTheDocument();
  });

  it("navigates with arrow keys, skipping disabled items, and selects with Enter", async () => {
    const { user, onSelect, onOpenChange } = setup();
    const input = screen.getByRole("combobox");

    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: /Open settings/ }).id,
    );

    // Wraps around the disabled "Delete workspace" option.
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: /New report/ }).id,
    );

    await user.keyboard("{Enter}");

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "new-report" }),
    );
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("selects an item on click", async () => {
    const { user, onSelect } = setup();

    await user.click(screen.getByText("Open settings"));

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "open-settings" }),
    );
  });

  it("does not select disabled items", async () => {
    const { user, onSelect } = setup();

    await user.click(screen.getByText("Delete workspace"));

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("supports a custom filter", async () => {
    const filter = vi.fn((item: CommandPaletteItem, query: string) =>
      item.id.startsWith(query.toLowerCase()),
    );
    const { user } = setup({ filter });

    await user.type(screen.getByRole("combobox"), "open");

    expect(filter).toHaveBeenCalled();
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByText("Open settings")).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    const { user, onOpenChange } = setup();

    await user.keyboard("{Escape}");

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("toggles with the hotkey when enabled", () => {
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        open={false}
        onOpenChange={onOpenChange}
        items={items}
        hotkey
      />,
    );

    fireEvent.keyDown(document, { key: "k", metaKey: true });

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("renders the loading state", () => {
    setup({ loading: true });

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });
});
