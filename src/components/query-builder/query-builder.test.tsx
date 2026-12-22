import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { QueryBuilder } from "./index";
import {
  createCondition,
  createGroup,
  QueryField,
  QueryGroup,
} from "./query-builder.shared";

const fields: QueryField[] = [
  { id: "name", label: "Name", type: "text" },
  { id: "amount", label: "Amount", type: "number" },
  {
    id: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
    ],
  },
  { id: "active", label: "Active", type: "boolean" },
  {
    id: "age",
    label: "Age",
    type: "number",
    operators: ["between"],
  },
];

function getRootGroup() {
  return screen.getByRole("group", { name: /where:/i });
}

describe("QueryBuilder Tests", () => {
  it("renders a default condition with the first field", () => {
    render(<QueryBuilder fields={fields} />);

    const root = getRootGroup();
    expect(root).toHaveAccessibleName("Where: all conditions");

    const field = within(root).getByRole("combobox", {
      name: "Field for condition 1",
    });
    expect(field).toHaveTextContent("Name");
    expect(
      within(root).getByRole("combobox", { name: "Operator for condition 1" }),
    ).toHaveTextContent("equals");
    expect(
      within(root).getByRole("textbox", { name: "Value for condition 1" }),
    ).toBeInTheDocument();
  });

  it("resets the operator and value editor when the field changes", async () => {
    const user = userEvent.setup();
    render(<QueryBuilder fields={fields} />);

    const root = getRootGroup();
    await user.click(
      within(root).getByRole("combobox", { name: "Field for condition 1" }),
    );
    fireEvent.click(within(screen.getByRole("listbox")).getByText("Active"));

    expect(
      within(root).getByRole("combobox", { name: "Operator for condition 1" }),
    ).toHaveTextContent("is true");
    expect(
      within(root).queryByRole("textbox", { name: "Value for condition 1" }),
    ).not.toBeInTheDocument();
  });

  it("adds and removes conditions", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<QueryBuilder fields={fields} onChange={handleChange} />);

    const root = getRootGroup();
    await user.click(within(root).getByRole("button", { name: "Condition" }));

    expect(
      within(root).getByRole("combobox", { name: "Field for condition 2" }),
    ).toBeInTheDocument();

    const lastQuery = handleChange.mock.calls.at(-1)?.[0] as QueryGroup;
    expect(lastQuery.children).toHaveLength(2);

    await user.click(
      within(root).getByRole("button", { name: "Remove condition 2" }),
    );

    expect(
      within(root).queryByRole("combobox", { name: "Field for condition 2" }),
    ).not.toBeInTheDocument();
    expect(
      (handleChange.mock.calls.at(-1)?.[0] as QueryGroup).children,
    ).toHaveLength(1);
  });

  it("switches the group conjunction", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<QueryBuilder fields={fields} onChange={handleChange} />);

    const root = getRootGroup();
    await user.click(within(root).getByRole("button", { name: "OR" }));

    expect(getRootGroup()).toHaveAccessibleName("Where: any conditions");
    expect(
      (handleChange.mock.calls.at(-1)?.[0] as QueryGroup).conjunction,
    ).toBe("or");
  });

  it("adds nested groups and respects maxDepth", async () => {
    const user = userEvent.setup();
    render(<QueryBuilder fields={fields} maxDepth={1} />);

    const root = getRootGroup();
    await user.click(within(root).getByRole("button", { name: "Group" }));

    const nested = screen.getByRole("group", {
      name: "Group: all conditions",
    });
    expect(
      within(nested).getByRole("button", { name: "Condition" }),
    ).toBeInTheDocument();
    expect(
      within(nested).queryByRole("button", { name: "Group" }),
    ).not.toBeInTheDocument();
  });

  it("renders a provided value and reports changes without mutating it", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    const value = createGroup("and", [createCondition("status", "equals")]);

    render(
      <QueryBuilder fields={fields} value={value} onChange={handleChange} />,
    );

    const root = getRootGroup();
    await user.click(within(root).getByRole("button", { name: "Condition" }));

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(value.children).toHaveLength(1);
    expect((handleChange.mock.calls[0][0] as QueryGroup).children).toHaveLength(
      2,
    );
  });

  it("renders range inputs for the between operator", async () => {
    const user = userEvent.setup();
    render(<QueryBuilder fields={fields} />);

    const root = getRootGroup();
    await user.click(
      within(root).getByRole("combobox", { name: "Field for condition 1" }),
    );
    fireEvent.click(within(screen.getByRole("listbox")).getByText("Age"));

    expect(
      within(root).getByRole("combobox", { name: "Operator for condition 1" }),
    ).toHaveTextContent("between");
    expect(
      within(root).getByLabelText("Range start for condition 1"),
    ).toBeInTheDocument();
    expect(
      within(root).getByLabelText("Range end for condition 1"),
    ).toBeInTheDocument();
  });
});
