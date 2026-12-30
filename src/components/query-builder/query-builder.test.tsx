import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { QueryBuilder } from "./index";
import {
  addNode,
  createCondition,
  createGroup,
  QueryField,
  QueryGroup,
  removeNode,
  updateNode,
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

  it("disables the conjunction toggle when disabled", () => {
    render(<QueryBuilder fields={fields} disabled />);

    expect(screen.getByRole("button", { name: "AND" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "OR" })).toBeDisabled();
  });

  it("edits boolean equals values with a True/False select", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    const boolFields: QueryField[] = [
      { id: "active", label: "Active", type: "boolean", operators: ["equals"] },
    ];
    const condition = {
      ...createCondition("active", "equals"),
      value: undefined,
    };

    render(
      <QueryBuilder
        fields={boolFields}
        defaultValue={createGroup("and", [condition])}
        onChange={handleChange}
      />,
    );

    const root = getRootGroup();
    const valueSelect = within(root).getByRole("combobox", {
      name: "Value for condition 1",
    });
    expect(valueSelect).toHaveTextContent("Select a value");

    await user.click(valueSelect);
    fireEvent.click(await screen.findByText("True"));

    const lastQuery = handleChange.mock.calls.at(-1)?.[0] as QueryGroup;
    expect(lastQuery.children[0]).toMatchObject({ value: true });
  });

  it("preserves untouched subtree identity in tree updates", () => {
    const conditionA = createCondition("name");
    const conditionB = createCondition("amount");
    const groupA = createGroup("and", [conditionA]);
    const groupB = createGroup("or", [conditionB]);
    const root = createGroup("and", [groupA, groupB]);

    const updated = updateNode(root, conditionB.id, (node) =>
      node.kind === "condition" ? { ...node, value: "42" } : node,
    );
    expect(updated).not.toBe(root);
    expect(updated.children[0]).toBe(groupA);
    expect(updated.children[1]).not.toBe(groupB);

    const removed = removeNode(updated, conditionA.id);
    expect(removed.children[0]).toEqual({ ...groupA, children: [] });
    expect(removed.children[1]).toBe(updated.children[1]);

    const added = addNode(removed, groupA.id, createCondition("status"));
    expect(added.children[1]).toBe(removed.children[1]);
    expect(added.children[0]).not.toBe(removed.children[0]);
  });
});
