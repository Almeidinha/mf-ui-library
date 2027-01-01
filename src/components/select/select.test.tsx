import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IconMinor } from "components/icon";
import { vi } from "vitest";

import { MenuList, Select } from "./index";

describe("Select Tests", () => {
  const options = [
    {
      label: "Brasil",
      value: "BR",
    },
    {
      label: "Canada",
      value: "CA",
    },
    {
      label: "Mexico",
      value: "MX",
    },
  ];

  const optionsWithDisabled = [
    { label: "Brasil", value: "BR" },
    { label: "Canada", value: "CA", disabled: true },
    { label: "Mexico", value: "MX" },
  ];

  it("should render the Select", () => {
    const { container } = render(
      <>
        <Select />
        <Select />
      </>,
    );

    const select = container.getElementsByClassName("select");
    expect(select.length).toBe(2);
  });

  it("should render the container value", () => {
    const { container } = render(<Select />);

    const valueContainer = container.getElementsByClassName("select-value");
    expect(valueContainer.length).toBe(1);
  });

  it("should render the Custom Label", () => {
    render(<Select label="Test Select" />);

    const select = screen.getByText("Test Select");
    expect(select).toBeInTheDocument();
  });

  it("should Open the menu on click", () => {
    render(<Select label="Test Select" options={options} />);

    const select = screen.getByText("Test Select");

    const optionBeforClick = screen.queryByText("Brasil");
    expect(optionBeforClick).not.toBeInTheDocument();

    fireEvent(
      select,
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      }),
    );

    const optionBRAfterClick = screen.getByText("Brasil");
    const optionCAAfterClick = screen.getByText("Canada");
    const optionMXCAAfterClick = screen.getByText("Mexico");

    expect(optionBRAfterClick).toBeInTheDocument();
    expect(optionCAAfterClick).toBeInTheDocument();
    expect(optionMXCAAfterClick).toBeInTheDocument();
  });

  it("exposes combobox, listbox and option semantics", async () => {
    const user = userEvent.setup();

    render(<Select label="Country" options={options} />);

    const combobox = screen.getByRole("combobox", { name: "Country" });
    expect(combobox).toHaveAttribute("aria-haspopup", "listbox");
    expect(combobox).toHaveAttribute("aria-expanded", "false");
    // No listbox in the DOM while closed, so no dangling references.
    expect(combobox).not.toHaveAttribute("aria-controls");
    expect(combobox).not.toHaveAttribute("aria-activedescendant");

    await user.click(combobox);

    const listbox = await screen.findByRole("listbox");
    expect(listbox).toHaveAccessibleName("Country");
    expect(combobox).toHaveAttribute("aria-controls", listbox.id);
    expect(combobox).toHaveAttribute("aria-expanded", "true");

    const firstOption = screen.getAllByRole("option")[0];
    expect(firstOption.id).toBe(`${listbox.id}-option-0`);

    await user.keyboard("{ArrowDown}");

    expect(combobox).toHaveAttribute("aria-activedescendant", firstOption.id);
  });

  it("Should Set a value on change", async () => {
    const handleChange = vi.fn();
    const handleClose = vi.fn();

    render(
      <Select
        label="Test Select"
        onChange={handleChange}
        onClose={handleClose}
        options={options}
      />,
    );

    const select = screen.getByText("Test Select");

    fireEvent(
      select,
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      }),
    );

    const optionMX = screen.getByText("Mexico");

    fireEvent(
      optionMX,
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(handleClose).toHaveBeenCalled();

    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await waitFor(() => {
      expect(document.querySelector(".select-menu")).not.toBeInTheDocument();
    });

    expect(handleChange).toHaveBeenCalledWith("MX", {
      label: "Mexico",
      value: "MX",
    });
  });

  it("Should trigger the inputChange", async () => {
    const handleInputChange = vi.fn();
    const user = userEvent.setup();

    const { container } = render(
      <Select
        label="Test Select"
        searchable
        searchDebounce={0}
        iconPosition="left"
        onInputChange={handleInputChange}
        options={options}
      />,
    );

    const selectValue = container.querySelector(".select-value") as HTMLElement;
    await user.click(selectValue);

    const search = await screen.findByRole("textbox", { name: "Search" });
    search.innerText = "mexico";
    fireEvent.input(search);

    await waitFor(() => {
      expect(handleInputChange).toHaveBeenCalledWith("mexico");
    });
  });

  it("should render the custom menu", () => {
    const setSelectOptions = options.map((opt, index) => ({
      ...opt,
      icon: <IconMinor.Clone />,
      helperText: `Lorem ipsum dolor sit amet - ${index}`,
    }));

    render(
      <Select
        menuComponent={MenuList}
        label="Test Select"
        options={setSelectOptions}
      />,
    );

    const select = screen.getByText("Test Select");

    fireEvent(
      select,
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(screen.getByText("Lorem ipsum dolor sit amet - 0")).toBeTruthy();
    expect(screen.getByText("Lorem ipsum dolor sit amet - 1")).toBeTruthy();
    expect(screen.getByText("Lorem ipsum dolor sit amet - 2")).toBeTruthy();
  });

  it("Should not close the menu on select option if it is a multi select", () => {
    const handleChange = vi.fn();
    const handleClose = vi.fn();

    render(
      <Select
        label="Test Select"
        onChange={handleChange}
        onClose={handleClose}
        options={options}
        multi
      />,
    );

    const select = screen.getByText("Test Select");

    fireEvent(
      select,
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      }),
    );

    const optionMX = screen.getByText("Mexico");

    fireEvent(
      optionMX,
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(handleClose).toHaveBeenCalledTimes(0);
  });

  it("shows a loading indicator and marks the combobox busy", () => {
    render(<Select label="Country" options={options} loading />);

    const combobox = screen.getByRole("combobox", { name: "Country" });

    expect(combobox).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("Should hide the placeholder when the user types", async () => {
    const handleInputChange = vi.fn();
    const user = userEvent.setup();

    const { container } = render(
      <Select
        label="Test Select"
        searchable
        searchDebounce={0}
        iconPosition="left"
        onInputChange={handleInputChange}
        options={options}
        placeholder="Type something"
      />,
    );

    const placeHolder = screen.getByText("Type something");
    expect(placeHolder).toBeInTheDocument();

    const selectValue = container.querySelector(".select-value") as HTMLElement;
    await user.click(selectValue);

    const search = await screen.findByRole("textbox", { name: "Search" });
    search.innerText = "mexico";
    fireEvent.input(search);

    const newPlaceHolder = screen.queryByText("Type something");
    expect(newPlaceHolder).toBeNull();
  });

  it("renders errorText below and wires aria attributes", () => {
    render(
      <Select
        label="Country"
        options={options}
        errorText="Please choose a country"
      />,
    );

    const combobox = screen.getByRole("combobox", { name: "Country" });
    const errorId = combobox.getAttribute("aria-errormessage");

    expect(screen.getByText("Please choose a country")).toBeInTheDocument();
    expect(combobox).toHaveAttribute("aria-invalid", "true");
    expect(errorId).toBeTruthy();
    expect(combobox.getAttribute("aria-describedby")).toContain(errorId);
    expect(document.getElementById(errorId ?? "")).toHaveTextContent(
      "Please choose a country",
    );
  });

  it("portals the menu by default", async () => {
    const user = userEvent.setup();

    render(<Select label="Country" options={options} />);

    await user.click(screen.getByRole("combobox", { name: "Country" }));

    const listbox = await screen.findByRole("listbox");
    // Portaled menus live directly under document.body, not inside the
    // select container.
    expect(listbox.closest(".select")).toBeNull();
    expect(document.body.contains(listbox)).toBe(true);
  });

  it("never selects a disabled option by click or keyboard", async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Select
        label="Country"
        options={optionsWithDisabled}
        onChange={handleChange}
      />,
    );

    const combobox = screen.getByRole("combobox", { name: "Country" });
    await user.click(combobox);

    // Mouse: clicking the disabled row does nothing.
    const canada = await screen.findByRole("option", { name: /Canada/ });
    await user.click(canada);
    expect(handleChange).not.toHaveBeenCalled();

    // Keyboard: arrows skip Canada, Enter commits Mexico.
    await user.keyboard("{ArrowDown}");
    expect(combobox).toHaveAttribute(
      "aria-activedescendant",
      expect.stringMatching(/option-0$/),
    );
    await user.keyboard("{ArrowDown}");
    expect(combobox).toHaveAttribute(
      "aria-activedescendant",
      expect.stringMatching(/option-2$/),
    );
    await user.keyboard("{Enter}");

    expect(handleChange).toHaveBeenCalledWith(
      "MX",
      expect.objectContaining({ label: "Mexico" }),
    );
  });

  it("toggles multi selections in the legacy MenuList", async () => {
    const handleSelect = vi.fn();
    const user = userEvent.setup();

    render(
      <Select
        label="Country"
        multi
        options={options}
        value={["BR"]}
        menuComponent={MenuList}
        onChange={handleSelect}
      />,
    );

    const combobox = screen.getByRole("combobox", { name: "Country" });
    await user.click(combobox);

    const brasil = await screen.findByRole("option", { name: /Brasil/ });
    // fireEvent: the Slide enter animation keeps pointer-events:none in
    // jsdom, which user-event rightly rejects.
    fireEvent.click(brasil);

    // Already selected -> removed, not duplicated.
    expect(handleSelect).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ label: "Brasil" }),
    );
  });
});
