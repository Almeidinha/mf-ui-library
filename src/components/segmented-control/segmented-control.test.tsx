import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, vi } from "vitest";

import { SegmentedControl, SegmentedControlOption } from "./index";

const options: SegmentedControlOption[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month", disabled: true },
  { value: "year", label: "Year" },
];

describe("SegmentedControl Tests", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a radiogroup with one checked radio", () => {
    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        defaultValue="week"
      />,
    );

    expect(
      screen.getByRole("radiogroup", { name: "Period" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(screen.getByRole("radio", { name: "Week" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Day" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("selects an option and calls onChange", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        defaultValue="day"
        onChange={handleChange}
      />,
    );

    await user.click(screen.getByRole("radio", { name: "Week" }));

    expect(handleChange).toHaveBeenCalledWith("week");
    expect(screen.getByRole("radio", { name: "Week" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("does not change a controlled value by itself", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        value="day"
        onChange={handleChange}
      />,
    );

    await user.click(screen.getByRole("radio", { name: "Week" }));

    expect(handleChange).toHaveBeenCalledWith("week");
    expect(screen.getByRole("radio", { name: "Day" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("moves with the arrow keys, skipping disabled options", async () => {
    const user = userEvent.setup();

    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        defaultValue="week"
      />,
    );

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("radio", { name: "Year" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Year" })).toHaveFocus();
  });

  it("reverses horizontal arrows in RTL", async () => {
    const originalGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
      const style = originalGetComputedStyle(element);

      return new Proxy(style, {
        get(target, property, receiver) {
          if (property === "direction") {
            return "rtl";
          }

          const value = Reflect.get(target, property, receiver) as unknown;

          return typeof value === "function"
            ? (value as (...args: unknown[]) => unknown).bind(target)
            : value;
        },
      });
    });
    const user = userEvent.setup();

    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        defaultValue="week"
      />,
    );

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("radio", { name: "Day" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("supports Home and End", async () => {
    const user = userEvent.setup();

    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        defaultValue="week"
      />,
    );

    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByRole("radio", { name: "Year" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await user.keyboard("{Home}");
    expect(screen.getByRole("radio", { name: "Day" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("keeps the group keyboard-reachable when the selected option is disabled", async () => {
    const user = userEvent.setup();

    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        defaultValue="month"
      />,
    );

    // Month is selected but disabled: it stays checked, yet the tab stop
    // lands on the first enabled option (Day) so the group is reachable.
    expect(screen.getByRole("radio", { name: "Month" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Day" })).toHaveAttribute(
      "tabindex",
      "0",
    );

    await user.tab();
    expect(screen.getByRole("radio", { name: "Day" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Week" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("focuses options whose values contain quotes or brackets", async () => {
    const user = userEvent.setup();

    render(
      <SegmentedControl
        aria-label="Period"
        options={[
          { value: 'da"y', label: "Day" },
          { value: "we]ek", label: "Week" },
        ]}
        defaultValue='da"y'
      />,
    );

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("radio", { name: "Week" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Week" })).toHaveFocus();
  });

  it("ignores clicks when disabled", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SegmentedControl
        aria-label="Period"
        options={options}
        defaultValue="day"
        disabled
        onChange={handleChange}
      />,
    );

    await user.click(screen.getByRole("radio", { name: "Week" }));

    expect(handleChange).not.toHaveBeenCalled();
  });
});
