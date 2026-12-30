import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { MultiChoiceList } from "./multi-choice-list";

describe("MultiChoiceList Tests", () => {
  it("should render the amount of checkbox matching with the options size", () => {
    render(
      <MultiChoiceList
        options={[
          {
            value: "My checkbox 1",
            label: "My Awesome label",
            id: "My checkbox 1",
            helpMessage: "Alternative text here",
          },
          {
            value: "My checkbox 2",
            label: "My Awesome label",
            id: "My checkbox 2",
          },
        ]}
        value={[]}
        onChange={() => void 0}
      />,
    );

    expect(screen.getByText("Alternative text here")).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox").length).toBe(2);
  });
  it("should not render anything if dont send valid options", () => {
    render(<MultiChoiceList options={[]} />);
    expect(screen.queryAllByRole("checkbox").length).toBe(0);
  });

  it("toggles uncontrolled selections and reports the next value", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(
      <MultiChoiceList
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        defaultValue={["a"]}
        onChange={onChange}
      />,
    );

    const [alpha, beta] = screen.getAllByRole<HTMLInputElement>("checkbox");
    expect(alpha.checked).toBe(true);
    expect(beta.checked).toBe(false);

    await user.click(beta);
    expect(beta.checked).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);

    await user.click(alpha);
    expect(alpha.checked).toBe(false);
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
  });

  it("calls onChange with the next value in controlled mode", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(
      <MultiChoiceList
        options={[{ value: "a", label: "Alpha" }]}
        value={[]}
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledWith(["a"]);
  });

  it("wires help text and the group error via aria-describedby", () => {
    render(
      <MultiChoiceList
        options={[
          { value: "a", label: "Alpha", helpMessage: "Help for alpha" },
          { value: "b", label: "Beta" },
        ]}
        value={[]}
        onChange={() => undefined}
        errorMessage="Pick at least one"
      />,
    );

    const [alpha, beta] = screen.getAllByRole("checkbox");
    const errorElement = screen.getByText("Pick at least one").closest("[id]");

    expect(errorElement).not.toBeNull();
    expect(alpha).toHaveAttribute("aria-invalid", "true");
    expect(beta).toHaveAttribute("aria-invalid", "true");
    expect(alpha.getAttribute("aria-describedby")).toContain(errorElement?.id);
    expect(alpha.getAttribute("aria-describedby")).toContain("-help");
    expect(beta.getAttribute("aria-describedby")).toBe(errorElement?.id);
  });

  it("generates unique ids per instance and a shared group name", () => {
    const { container } = render(
      <>
        <MultiChoiceList
          options={[
            { value: "a b", label: "Alpha" },
            { value: "c", label: "Beta" },
          ]}
          value={[]}
          onChange={() => undefined}
        />
        <MultiChoiceList
          options={[{ value: "a b", label: "Alpha" }]}
          value={[]}
          onChange={() => undefined}
        />
      </>,
    );

    const [first, second, third] =
      screen.getAllByRole<HTMLInputElement>("checkbox");
    expect(first.id).toBeTruthy();
    expect(third.id).not.toBe(first.id);
    // Shared within an instance, distinct across instances.
    expect(first.name).toBeTruthy();
    expect(second.name).toBe(first.name);
    expect(third.name).not.toBe(first.name);

    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("renders only the error when there are no options", () => {
    render(<MultiChoiceList options={[]} errorMessage="Selection required" />);

    expect(screen.getByText("Selection required")).toBeInTheDocument();
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  });
});
