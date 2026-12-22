import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Combobox, ComboboxOption } from "./index";

const options: ComboboxOption<string>[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry", disabled: true },
];

describe("Combobox Tests", () => {
  it("renders an accessible combobox and opens the listbox", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} />);

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    expect(combobox).toHaveAttribute("aria-expanded", "false");

    await user.click(combobox);

    const listbox = await screen.findByRole("listbox");
    expect(listbox).toHaveAccessibleName("Fruit");
    expect(combobox).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option")).toHaveLength(4);
  });

  it("sets aria-activedescendant to the highlighted option", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} />);

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);

    const firstOption = screen.getAllByRole("option")[0];
    expect(combobox).toHaveAttribute("aria-activedescendant", firstOption.id);

    await user.keyboard("{ArrowDown}");
    expect(combobox).toHaveAttribute(
      "aria-activedescendant",
      screen.getAllByRole("option")[1].id,
    );
  });

  it("filters options as the user types", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} />);

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);
    await user.type(combobox, "blue");

    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(
      screen.getByRole("option", { name: "Blueberry" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Apple" }),
    ).not.toBeInTheDocument();
  });

  it("selects an option on click and closes the menu", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox label="Fruit" options={options} onChange={handleChange} />,
    );

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);
    await user.click(screen.getByRole("option", { name: "Banana" }));

    expect(handleChange).toHaveBeenCalledWith("banana", options[1]);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(combobox).toHaveValue("Banana");
  });

  it("selects the highlighted option with the keyboard", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox label="Fruit" options={options} onChange={handleChange} />,
    );

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);
    await user.keyboard("{ArrowDown}{Enter}");

    expect(handleChange).toHaveBeenCalledWith("banana", options[1]);
    expect(combobox).toHaveValue("Banana");
  });

  it("skips disabled options when moving with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} />);

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);
    await user.keyboard("{Home}");

    // Cherry (last) is disabled, so End should not land on it via arrows.
    await user.keyboard("{ArrowUp}");

    expect(combobox).toHaveAttribute(
      "aria-activedescendant",
      screen.getAllByRole("option")[2].id,
    );
  });

  it("clears the selection when clearable", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox
        label="Fruit"
        options={options}
        defaultValue="apple"
        clearable
        onChange={handleChange}
      />,
    );

    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveValue(
      "Apple",
    );

    await user.click(screen.getByRole("button", { name: "Clear selection" }));

    expect(handleChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveValue("");
  });

  it("shows the loading and empty states", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Combobox label="Fruit" options={options} loading />,
    );

    await user.click(screen.getByRole("combobox", { name: "Fruit" }));
    expect(screen.getByRole("status")).toHaveTextContent("Loading...");

    rerender(<Combobox label="Fruit" options={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent("No results found");
  });

  it("supports a controlled value", () => {
    render(<Combobox label="Fruit" options={options} value="blueberry" />);

    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveValue(
      "Blueberry",
    );
  });

  it("closes on escape", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} />);

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);
    expect(await screen.findByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });
});
