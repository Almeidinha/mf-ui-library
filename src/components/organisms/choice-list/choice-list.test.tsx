import { render, screen } from "@testing-library/react";

import { ChoiceList } from "./choice-list";

describe("ChoiceList Tests", () => {
  it("should render the amount of radio buttons matching with the options size", () => {
    render(
      <ChoiceList
        options={[
          {
            label: "My Awesome label",
            value: "1",
            id: "My radio 1",
            checked: true,
          },
          {
            label: "My Awesome label",
            value: "2",
            id: "My radio 2",
          },
        ]}
        selected={undefined}
        onChange={() => undefined}
      />,
    );

    expect(screen.getAllByRole("radio").length).toBe(2);
  });
  it("renders a group-level error once and wires it to every radio", () => {
    render(
      <ChoiceList
        options={[
          { label: "Apple", value: "apple" },
          { label: "Banana", value: "banana" },
        ]}
        selected={undefined}
        onChange={() => undefined}
        errorText="Please select a fruit"
      />,
    );

    expect(screen.getAllByText("Please select a fruit")).toHaveLength(1);
    const errorElement = screen
      .getByText("Please select a fruit")
      .closest("[id]");

    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toHaveAttribute("aria-invalid", "true");
      expect(radio.getAttribute("aria-describedby")).toContain(
        errorElement?.id,
      );
    }
  });

  it("applies error styling to the group without a message", () => {
    render(
      <ChoiceList
        options={[{ label: "Apple", value: "apple" }]}
        selected={undefined}
        onChange={() => undefined}
        error
      />,
    );

    expect(screen.getByRole("radio")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("radio")).not.toHaveAttribute("aria-errormessage");
  });

  it("labels the group and generates unique radio ids per instance", () => {
    const { container } = render(
      <>
        <ChoiceList
          options={[{ label: "Apple", value: "apple" }]}
          selected={undefined}
          onChange={() => undefined}
          aria-label="Favorite fruit"
        />
        <ChoiceList
          options={[{ label: "Apple", value: "apple" }]}
          selected={undefined}
          onChange={() => undefined}
          aria-label="Favorite fruit"
        />
      </>,
    );

    expect(
      screen.getAllByRole("group", { name: "Favorite fruit" }),
    ).toHaveLength(2);
    const ids = [...container.querySelectorAll("input[id]")].map((el) => el.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });

  it("should not render anything if dont send valid options", () => {
    render(
      <ChoiceList
        options={[]}
        selected={undefined}
        onChange={() => undefined}
      />,
    );
    expect(screen.queryAllByRole("radio").length).toBe(0);
  });
});
