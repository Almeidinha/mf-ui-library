import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Menubar, MenubarMenu } from "./index";

function createMenus(): MenubarMenu[] {
  return [
    {
      value: "file",
      label: "File",
      items: [
        { label: "New report", onClick: vi.fn(), shortcut: "⌘N" },
        { label: "Open", onClick: vi.fn() },
        { separator: true },
        { label: "Export", disabled: true },
      ],
    },
    {
      value: "view",
      label: "View",
      items: [{ label: "Toggle sidebar", onClick: vi.fn() }],
    },
  ];
}

function renderMenubar(menus = createMenus()) {
  return { ...render(<Menubar menus={menus} aria-label="Editor" />), menus };
}

describe("Menubar Tests", () => {
  it("renders a menubar with its triggers", () => {
    renderMenubar();

    expect(screen.getByRole("menubar", { name: "Editor" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "File" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "View" })).toBeInTheDocument();
  });

  it("opens a menu on click", async () => {
    const user = userEvent.setup();
    renderMenubar();

    await user.click(screen.getByRole("menuitem", { name: "File" }));

    const menu = screen.getByRole("menu", { name: "File" });
    expect(
      within(menu).getByRole("menuitem", { name: "New report" }),
    ).toBeInTheDocument();
    expect(
      within(menu).getByRole("menuitem", { name: "Open" }),
    ).toBeInTheDocument();
  });

  it("runs an item action and closes", async () => {
    const user = userEvent.setup();
    const { menus } = renderMenubar();

    await user.click(screen.getByRole("menuitem", { name: "File" }));
    await user.click(screen.getByRole("menuitem", { name: "Open" }));

    expect(menus[0].items[1].onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("ignores disabled items", async () => {
    const user = userEvent.setup();
    renderMenubar();

    await user.click(screen.getByRole("menuitem", { name: "File" }));

    expect(screen.getByRole("menuitem", { name: "Export" })).toBeDisabled();
  });

  it("renders separators", async () => {
    const user = userEvent.setup();
    renderMenubar();

    await user.click(screen.getByRole("menuitem", { name: "File" }));

    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("opens with the keyboard and closes on escape with focus restored", async () => {
    const user = userEvent.setup();
    renderMenubar();

    const trigger = screen.getByRole("menuitem", { name: "File" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });

    const menu = await screen.findByRole("menu", { name: "File" });
    await waitFor(() => {
      expect(
        within(menu).getByRole("menuitem", { name: "New report" }),
      ).toHaveFocus();
    });

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("moves between top-level triggers with arrow keys", () => {
    renderMenubar();

    const file = screen.getByRole("menuitem", { name: "File" });
    const view = screen.getByRole("menuitem", { name: "View" });
    file.focus();

    fireEvent.keyDown(file, { key: "ArrowRight" });
    expect(view).toHaveFocus();

    fireEvent.keyDown(view, { key: "ArrowLeft" });
    expect(file).toHaveFocus();
  });

  it("closes on outside click", async () => {
    const user = userEvent.setup();
    renderMenubar();

    await user.click(screen.getByRole("menuitem", { name: "File" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("does not open a disabled menu", async () => {
    const user = userEvent.setup();
    renderMenubar([
      {
        value: "help",
        label: "Help",
        disabled: true,
        items: [{ label: "Docs" }],
      },
    ]);

    await user.click(screen.getByRole("menuitem", { name: "Help" }));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
