import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Checkbox } from "./checkboxv2";

it("cycles uncontrolled three-state values and synchronizes the DOM flag", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(
    <Checkbox
      indeterminate
      defaultChecked={false}
      onChange={onChange}
      aria-label="Choice"
    />,
  );
  const checkbox = screen.getByRole("checkbox");
  await user.click(checkbox);
  expect(checkbox).toBeChecked();
  await user.click(checkbox);
  expect(checkbox).toBePartiallyChecked();
  await user.click(checkbox);
  expect(checkbox).not.toBeChecked();
  expect(checkbox).not.toBePartiallyChecked();
  expect(onChange.mock.calls).toEqual([[true], [undefined], [false]]);
});

it("keeps an explicitly undefined controlled value mixed until the parent changes it", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  const { rerender } = render(
    <Checkbox
      indeterminate
      checked={undefined}
      onChange={onChange}
      aria-label="Choice"
    />,
  );
  const checkbox = screen.getByRole("checkbox");
  expect(checkbox).toBePartiallyChecked();
  await user.click(checkbox);
  expect(onChange).toHaveBeenCalledWith(false);
  expect(checkbox).toBePartiallyChecked();
  rerender(
    <Checkbox
      indeterminate
      checked={true}
      onChange={onChange}
      aria-label="Choice"
    />,
  );
  expect(checkbox).toBeChecked();
  expect(checkbox).not.toBePartiallyChecked();
});

it("respects default state and disabled behavior", async () => {
  const onChange = vi.fn();
  render(
    <Checkbox
      defaultChecked
      disabled
      onChange={onChange}
      aria-label="Choice"
    />,
  );
  await userEvent.click(screen.getByRole("checkbox"));
  expect(screen.getByRole("checkbox")).toBeChecked();
  expect(onChange).not.toHaveBeenCalled();
});

it("keeps an undefined two-state value uncontrolled", async () => {
  render(<Checkbox checked={undefined} aria-label="Choice" />);
  const checkbox = screen.getByRole("checkbox");
  expect(checkbox).toHaveAttribute("aria-checked", "false");
  await userEvent.click(checkbox);
  expect(checkbox).toBeChecked();
});

it("renders an optional label that toggles the checkbox", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Checkbox label="Accept terms" onChange={onChange} />);

  const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });

  await user.click(screen.getByText("Accept terms"));

  expect(checkbox).toBeChecked();
  expect(onChange).toHaveBeenCalledWith(true);
});

it("places the label before the box when labelPosition is start", () => {
  render(<Checkbox label="Before" labelPosition="start" />);

  const label = screen.getByText("Before");
  const checkbox = screen.getByRole("checkbox");

  expect(label.nextElementSibling).toBe(checkbox);
});

it("does not toggle from the label when disabled", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Checkbox label="Locked" disabled onChange={onChange} />);

  await user.click(screen.getByText("Locked"));

  expect(onChange).not.toHaveBeenCalled();
});

it("renders errorText below and wires aria attributes", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <Checkbox
      label="Accept terms"
      errorText="You must accept the terms"
      onChange={onChange}
    />,
  );

  const checkbox = screen.getByRole("checkbox");
  const errorId = checkbox.getAttribute("aria-errormessage");

  expect(screen.getByText("You must accept the terms")).toBeInTheDocument();
  expect(checkbox).toHaveAttribute("aria-invalid", "true");
  expect(checkbox.getAttribute("aria-describedby")).toContain(errorId);
  expect(document.getElementById(errorId ?? "")).toHaveTextContent(
    "You must accept the terms",
  );

  await user.click(checkbox);
  expect(onChange).toHaveBeenCalledWith(true);
});

it("exposes aria-invalid for the error boolean without a message", () => {
  render(<Checkbox label="Accept terms" error />);

  const checkbox = screen.getByRole("checkbox");
  expect(checkbox).toHaveAttribute("aria-invalid", "true");
  expect(checkbox).not.toHaveAttribute("aria-errormessage");
});
