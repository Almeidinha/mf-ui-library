import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Combobox, ComboboxOption } from "./index";

// jsdom does not compute animation-name from stylesheets, so check that one
// of the element's styled classes carries an `animation:` rule.
function hasAnimationApplied(element: HTMLElement): boolean {
  const cssText = Array.from(document.querySelectorAll("style"))
    .map((style) => style.textContent)
    .join("\n");

  return Array.from(element.classList).some((cls) =>
    new RegExp(`\\.${cls}[^}]*animation:`).test(cssText),
  );
}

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
    expect(combobox).not.toHaveAttribute("aria-controls");

    await user.click(combobox);

    const listbox = await screen.findByRole("listbox");
    expect(listbox).toHaveAccessibleName("Fruit");
    expect(combobox).toHaveAttribute("aria-controls", listbox.id);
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

  it("does not activate or select a disabled option", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox label="Fruit" options={options} onChange={handleChange} />,
    );

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);

    const firstOptionId = combobox.getAttribute("aria-activedescendant");
    const cherry = screen.getByRole("option", { name: "Cherry" });

    expect(cherry).toHaveAttribute("aria-disabled", "true");
    expect(cherry).toHaveStyle({ opacity: "0.6", cursor: "not-allowed" });

    await user.hover(cherry);
    expect(combobox).toHaveAttribute("aria-activedescendant", firstOptionId);

    await user.click(cherry);
    expect(handleChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).toBeInTheDocument();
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

  it("portals and animates the menu by default", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} />);

    await user.click(screen.getByRole("combobox", { name: "Fruit" }));

    const listbox = await screen.findByRole("listbox");
    // No disablePortal prop: the menu is portaled by default (like Select)
    // and lives outside the combobox root.
    expect(listbox.closest("[data-mf-combobox]")).toBeNull();
    expect(hasAnimationApplied(listbox)).toBe(true);
  });

  it("animates the menu in portal mode", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} disablePortal={false} />);

    await user.click(screen.getByRole("combobox", { name: "Fruit" }));

    const listbox = await screen.findByRole("listbox");
    // Portalled outside the combobox root...
    expect(listbox.closest("[data-mf-combobox]")).toBeNull();
    // ...but the same panel animation still applies.
    expect(hasAnimationApplied(listbox)).toBe(true);
  });

  it("renders errorText when closed and hides it while open", async () => {
    const user = userEvent.setup();
    render(
      <Combobox label="Fruit" options={options} errorText="Pick a fruit" />,
    );

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    expect(screen.getByText("Pick a fruit")).toBeInTheDocument();
    expect(combobox).toHaveAttribute("aria-invalid", "true");
    expect(combobox.getAttribute("aria-describedby")).toContain(
      combobox.getAttribute("aria-errormessage"),
    );

    await user.click(combobox);
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    expect(screen.queryByText("Pick a fruit")).not.toBeInTheDocument();
    expect(combobox).toHaveAttribute("aria-invalid", "true");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.getByText("Pick a fruit")).toBeInTheDocument();
    });
  });

  it("selects the row under the pointer on mouseup after drifting across rows", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox label="Fruit" options={options} onChange={handleChange} />,
    );

    await user.click(screen.getByRole("combobox", { name: "Fruit" }));

    fireEvent.mouseDown(screen.getByRole("option", { name: "Banana" }));
    fireEvent.mouseUp(screen.getByRole("option", { name: "Blueberry" }));

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith("blueberry", options[2]);
  });

  it("does not select when the pointer is released outside the menu", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox label="Fruit" options={options} onChange={handleChange} />,
    );

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);

    fireEvent.mouseDown(screen.getByRole("option", { name: "Banana" }));
    fireEvent.mouseUp(combobox);

    expect(handleChange).not.toHaveBeenCalled();
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("commits once and keeps focus in the input on a normal option click", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox label="Fruit" options={options} onChange={handleChange} />,
    );

    const combobox = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(combobox);
    await user.click(screen.getByRole("option", { name: "Banana" }));

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith("banana", options[1]);
    expect(combobox).toHaveFocus();
  });

  it("still selects on a bare click without mouse events", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Combobox label="Fruit" options={options} onChange={handleChange} />,
    );

    await user.click(screen.getByRole("combobox", { name: "Fruit" }));
    fireEvent.click(screen.getByRole("option", { name: "Banana" }));

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith("banana", options[1]);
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
