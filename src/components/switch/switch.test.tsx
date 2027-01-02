import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Switch } from "./switch";

describe("Switch Tests", () => {
  it("should render the component and handle event after click", async () => {
    const spyOnChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch onChange={spyOnChange} />);

    expect(spyOnChange).not.toHaveBeenCalled();
    const myComponent = screen.getByRole("switch");

    expect(myComponent).toBeInTheDocument();

    await user.click(myComponent.closest("label") ?? myComponent);
    expect(spyOnChange).toHaveBeenCalled();
  });

  it("wires help text to the input via aria-describedby", () => {
    render(<Switch label="Feature" helpText="Explain here" />);

    const input = screen.getByRole("switch");
    const describedById = input.getAttribute("aria-describedby");

    expect(describedById).toBeTruthy();
    expect(document.getElementById(describedById ?? "")).toHaveTextContent(
      "Explain here",
    );
  });

  it("toggles when the visible label is clicked", async () => {
    const spyOnChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch label="Feature" onChange={spyOnChange} />);

    await user.click(screen.getByText("Feature"));

    const call = spyOnChange.mock.calls[0] as
      | [boolean, { target: HTMLInputElement }]
      | undefined;
    expect(call?.[0]).toBe(true);
    expect(call?.[1].target).toBeInstanceOf(HTMLInputElement);
  });

  it("reports false when a checked switch is clicked", async () => {
    const spyOnChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch checked onChange={spyOnChange} />);

    // The input itself is pointer-events: none; clicks land on the label.
    await user.click(
      screen.getByRole("switch").closest("label") ?? screen.getByRole("switch"),
    );

    const call = spyOnChange.mock.calls[0] as
      | [boolean, { target: HTMLInputElement }]
      | undefined;
    expect(call?.[0]).toBe(false);
    expect(call?.[1].target).toBeInstanceOf(HTMLInputElement);
  });

  it("forwards refs to the underlying input", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Switch ref={ref} />);

    expect(ref.current).toBe(screen.getByRole("switch"));
  });

  it("should not handle event after click if switch is disabled", async () => {
    const spyOnChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch disabled onChange={spyOnChange} />);

    expect(spyOnChange).not.toHaveBeenCalled();
    const myComponent = screen.getByRole("switch");

    await user.click(myComponent.closest("label") ?? myComponent);

    expect(spyOnChange).not.toHaveBeenCalled();
  });
});
