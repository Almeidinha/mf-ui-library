import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { ContextMenu, ContextMenuItem } from "./index";

function createItems(): ContextMenuItem[] {
  return [
    { label: "Rename", onClick: vi.fn() },
    { label: "Duplicate", onClick: vi.fn() },
    { separator: true },
    { label: "Delete", onClick: vi.fn(), destructive: true },
    { label: "Disabled", onClick: vi.fn(), disabled: true },
  ];
}

function renderMenu(items: ContextMenuItem[] = createItems()) {
  const result = render(
    <ContextMenu items={items}>
      <button type="button">Target</button>
    </ContextMenu>,
  );

  return { ...result, items };
}

function openWithRightClick(items?: ContextMenuItem[]) {
  const rendered = renderMenu(items);
  fireEvent.contextMenu(screen.getByRole("button", { name: "Target" }), {
    clientX: 100,
    clientY: 60,
  });
  return rendered;
}

describe("ContextMenu Tests", () => {
  it("opens on right click", () => {
    openWithRightClick();

    expect(
      screen.getByRole("menu", { name: "Context menu" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Rename" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Duplicate" }),
    ).toBeInTheDocument();
  });

  it("does not open when disabled", () => {
    render(
      <ContextMenu items={createItems()} disabled>
        <button type="button">Target</button>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByRole("button", { name: "Target" }));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("runs an item action and closes", async () => {
    const user = userEvent.setup();
    const { items } = openWithRightClick();

    await user.click(screen.getByRole("menuitem", { name: "Rename" }));

    expect(items[0].onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("ignores disabled items", async () => {
    const user = userEvent.setup();
    const { items } = openWithRightClick();

    await user.click(screen.getByRole("menuitem", { name: "Disabled" }));

    expect(items[4].onClick).not.toHaveBeenCalled();
  });

  it("renders separators", () => {
    openWithRightClick();

    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("closes on escape and restores focus", async () => {
    const user = userEvent.setup();
    renderMenu();

    const target = screen.getByRole("button", { name: "Target" });
    target.focus();
    fireEvent.contextMenu(target);

    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    });

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(target).toHaveFocus();
  });

  it("navigates with the arrow keys", async () => {
    const user = userEvent.setup();
    openWithRightClick();

    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    });

    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
  });

  it("opens with the keyboard", () => {
    renderMenu();

    const target = screen.getByRole("button", { name: "Target" });
    target.focus();

    fireEvent.keyDown(target, { key: "F10", shiftKey: true });

    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("applies fixed positioning without a portal when disablePortal is set", () => {
    render(
      <ContextMenu items={createItems()} disablePortal>
        <button type="button">Target</button>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByRole("button", { name: "Target" }), {
      clientX: 100,
      clientY: 60,
    });

    const menu = screen.getByRole("menu", { name: "Context menu" });
    // The AnchoredLayer wrapper carries the computed fixed positioning
    // even in inline mode, instead of flowing below the trigger.
    expect(menu.parentElement).toHaveStyle({ position: "fixed" });
  });

  it("closes on an outside click", () => {
    openWithRightClick();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("reports open changes", () => {
    const handleOpenChange = vi.fn();
    render(
      <ContextMenu items={createItems()} onOpenChange={handleOpenChange}>
        <button type="button">Target</button>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByRole("button", { name: "Target" }));

    expect(handleOpenChange).toHaveBeenCalledWith(true);
  });
});
