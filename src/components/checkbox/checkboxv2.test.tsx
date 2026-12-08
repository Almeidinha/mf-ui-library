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
