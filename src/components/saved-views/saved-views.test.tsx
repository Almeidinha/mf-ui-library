import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { SavedViewsMenu } from "./saved-views";

type State = { sort: string };

const views = [
  { id: "1", name: "By name", state: { sort: "name" }, createdAt: 1 },
  { id: "2", name: "By date", state: { sort: "date" }, createdAt: 2 },
];

async function openMenu() {
  const user = userEvent.setup();
  render(
    <SavedViewsMenu
      views={views}
      activeViewId="1"
      onSelect={vi.fn()}
      onSave={vi.fn()}
      onRename={vi.fn()}
      onDelete={vi.fn()}
      onReset={vi.fn()}
    />,
  );

  await user.click(screen.getByRole("button", { name: /views/i }));

  return user;
}

describe("SavedViewsMenu", () => {
  it("opens a dialog with the saved views", async () => {
    await openMenu();

    const dialog = await screen.findByRole("dialog", { name: "Saved views" });

    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "By name" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "By date" })).toBeInTheDocument();
  });

  it("selects a view and closes", async () => {
    const user = userEvent.setup();
    const handleSelect = vi.fn();

    render(<SavedViewsMenu<State> views={views} onSelect={handleSelect} />);

    await user.click(screen.getByRole("button", { name: /views/i }));
    await user.click(screen.getByRole("button", { name: "By date" }));

    expect(handleSelect).toHaveBeenCalledWith(views[1]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("saves a named view", async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn();

    render(
      <SavedViewsMenu<State>
        views={[]}
        onSelect={vi.fn()}
        onSave={handleSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: /views/i }));
    await user.type(
      screen.getByRole("textbox", { name: "New view name" }),
      "My view",
    );
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(handleSave).toHaveBeenCalledWith("My view");
  });

  it("renames and deletes a view", async () => {
    const user = userEvent.setup();
    const handleRename = vi.fn();
    const handleDelete = vi.fn();

    render(
      <SavedViewsMenu<State>
        views={views}
        onSelect={vi.fn()}
        onRename={handleRename}
        onDelete={handleDelete}
      />,
    );

    await user.click(screen.getByRole("button", { name: /views/i }));

    await user.click(screen.getByRole("button", { name: "Rename By date" }));
    const input = screen.getByRole("textbox", { name: "Rename By date" });
    await user.clear(input);
    await user.type(input, "Date view{Enter}");

    expect(handleRename).toHaveBeenCalledWith("2", "Date view");

    await user.click(screen.getByRole("button", { name: "Delete By name" }));

    expect(handleDelete).toHaveBeenCalledWith("1");
  });

  it("commits a rename on blur and discards it on Escape", async () => {
    const handleRename = vi.fn();
    const user = userEvent.setup();

    render(
      <SavedViewsMenu<State>
        views={views}
        onSelect={vi.fn()}
        onRename={handleRename}
      />,
    );

    await user.click(screen.getByRole("button", { name: /views/i }));
    await user.click(screen.getByRole("button", { name: "Rename By date" }));
    const input = screen.getByRole("textbox", { name: "Rename By date" });
    await user.clear(input);
    await user.type(input, "Blurred name");
    fireEvent.blur(input);

    expect(handleRename).toHaveBeenCalledWith("2", "Blurred name");

    await user.click(screen.getByRole("button", { name: "Rename By name" }));
    const input2 = screen.getByRole("textbox", { name: "Rename By name" });
    await user.clear(input2);
    await user.type(input2, "Discarded{Escape}");
    fireEvent.blur(input2);

    expect(handleRename).toHaveBeenCalledTimes(1);
  });

  it("resets to the default view", async () => {
    const user = userEvent.setup();
    const handleReset = vi.fn();

    render(
      <SavedViewsMenu<State>
        views={views}
        onSelect={vi.fn()}
        onReset={handleReset}
      />,
    );

    await user.click(screen.getByRole("button", { name: /views/i }));
    await user.click(screen.getByRole("button", { name: "Reset to default" }));

    expect(handleReset).toHaveBeenCalledTimes(1);
  });

  it("shows an empty state", async () => {
    await openMenu();
    expect(screen.queryByText("No saved views yet.")).not.toBeInTheDocument();

    const user = userEvent.setup();
    render(<SavedViewsMenu<State> views={[]} onSelect={vi.fn()} />);
    await user.click(screen.getAllByRole("button", { name: /views/i })[1]);

    expect(await screen.findByText("No saved views yet.")).toBeInTheDocument();
  });
});
