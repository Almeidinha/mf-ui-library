import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { TransferList, TransferListItem } from "./index";

const items: TransferListItem[] = [
  { value: "revenue", label: "Revenue" },
  { value: "cost", label: "Cost" },
  { value: "margin", label: "Margin", disabled: true },
  { value: "users", label: "Users" },
];

function getList(name: string) {
  return screen.getByRole("list", { name });
}

describe("TransferList Tests", () => {
  it("splits items into available and selected lists", () => {
    render(<TransferList items={items} defaultValue={["users"]} />);

    expect(
      within(getList("Available")).getByRole("checkbox", {
        name: "Revenue",
      }),
    ).toBeInTheDocument();
    expect(
      within(getList("Available")).queryByRole("checkbox", {
        name: "Users",
      }),
    ).not.toBeInTheDocument();
    expect(
      within(getList("Selected")).getByRole("checkbox", {
        name: "Users",
      }),
    ).toBeInTheDocument();
  });

  it("moves checked items to the selected list", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <TransferList
        items={items}
        defaultValue={["users"]}
        onChange={handleChange}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Revenue" }));
    await user.click(
      screen.getByRole("button", { name: "Move selected to selected list" }),
    );

    expect(handleChange).toHaveBeenCalledWith(["users", "revenue"], {
      moved: ["revenue"],
      direction: "toTarget",
    });
    expect(
      within(getList("Selected")).getByRole("checkbox", {
        name: "Revenue",
      }),
    ).toBeInTheDocument();
  });

  it("moves checked items back to the available list", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <TransferList
        items={items}
        defaultValue={["users", "cost"]}
        onChange={handleChange}
      />,
    );

    await user.click(
      within(getList("Selected")).getByRole("checkbox", {
        name: "Users",
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "Move selected to available list" }),
    );

    expect(handleChange).toHaveBeenCalledWith(["cost"], {
      moved: ["users"],
      direction: "toSource",
    });
  });

  it("selects all enabled items in a list", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<TransferList items={items} onChange={handleChange} />);

    await user.click(
      screen.getByRole("checkbox", { name: "Select all available" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Move selected to selected list" }),
    );

    expect(handleChange).toHaveBeenCalledWith(["revenue", "cost", "users"], {
      moved: ["revenue", "cost", "users"],
      direction: "toTarget",
    });
    // The disabled item is never selectable.
    expect(
      within(getList("Available")).getByRole("checkbox", {
        name: "Margin",
      }),
    ).toBeDisabled();
  });

  it("filters both lists when searchable", async () => {
    const user = userEvent.setup();

    render(<TransferList items={items} searchable defaultValue={["cost"]} />);

    await user.type(
      screen.getByRole("textbox", { name: "Search available" }),
      "rev",
    );

    expect(
      within(getList("Available")).getByRole("checkbox", {
        name: "Revenue",
      }),
    ).toBeInTheDocument();
    expect(
      within(getList("Available")).queryByRole("checkbox", {
        name: "Users",
      }),
    ).not.toBeInTheDocument();
  });

  it("moves an item on double click", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<TransferList items={items} onChange={handleChange} />);

    await user.dblClick(screen.getByText("Revenue"));

    expect(handleChange).toHaveBeenCalledWith(["revenue"], {
      moved: ["revenue"],
      direction: "toTarget",
    });
  });

  it("does not change a controlled value internally", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <TransferList items={items} value={["users"]} onChange={handleChange} />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Revenue" }));
    await user.click(
      screen.getByRole("button", { name: "Move selected to selected list" }),
    );

    expect(handleChange).toHaveBeenCalledWith(["users", "revenue"], {
      moved: ["revenue"],
      direction: "toTarget",
    });
    expect(
      within(getList("Available")).getByRole("checkbox", {
        name: "Revenue",
      }),
    ).toBeInTheDocument();
  });

  it("disables all interactions when disabled", async () => {
    const user = userEvent.setup();

    render(<TransferList items={items} disabled />);

    expect(screen.getByRole("checkbox", { name: "Revenue" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Move selected to selected list" }),
    ).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: "Revenue" }));
    expect(
      screen.getByRole("button", { name: "Move selected to selected list" }),
    ).toBeDisabled();
  });
});
