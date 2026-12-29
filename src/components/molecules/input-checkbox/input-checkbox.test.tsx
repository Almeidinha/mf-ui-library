import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { InputCheckbox } from "./input-checkbox";

describe("InputCheckbox Tests", () => {
  it("should render the component and handle event after click", async () => {
    const spyOnChange = vi.fn();
    const user = userEvent.setup();
    render(<InputCheckbox label="My Checkbox" onChange={spyOnChange} />);

    expect(spyOnChange).not.toHaveBeenCalled();
    const myComponent = screen.getByRole("checkbox");
    expect(screen.getByText("My Checkbox")).toBeInTheDocument();
    expect(myComponent).toBeInTheDocument();

    await user.click(myComponent);

    expect(spyOnChange).toHaveBeenCalled();
  });
  it("should not render the component if dont receive a label", () => {
    const { container } = render(<InputCheckbox label="" />);

    expect(container).toBeEmptyDOMElement();
  });
  it("renders errorText below the row and wires aria attributes", () => {
    render(<InputCheckbox label="My Checkbox" errorText="You must accept" />);

    const checkbox = screen.getByRole("checkbox");
    const errorId = checkbox.getAttribute("aria-errormessage");

    expect(screen.getByText("You must accept")).toBeInTheDocument();
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(checkbox.getAttribute("aria-describedby")).toContain(errorId);
    expect(document.getElementById(errorId ?? "")).toHaveTextContent(
      "You must accept",
    );
  });
  it("renders a single label element and toggles from the label text", async () => {
    const spyOnChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <InputCheckbox label="My Checkbox" onChange={spyOnChange} />,
    );

    expect(container.querySelectorAll("label")).toHaveLength(1);

    await user.click(screen.getByText("My Checkbox"));

    expect(spyOnChange).toHaveBeenCalledTimes(1);
  });
});
