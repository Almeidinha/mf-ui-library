import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DateRangePicker,
  getRelativeDateRangePresets,
} from "./date-range-picker";

describe("DateRangePicker", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2024, 0, 15, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the range placeholder", () => {
    render(<DateRangePicker label="Period" />);

    expect(screen.getByRole("combobox")).toHaveAttribute(
      "placeholder",
      "DD/MM/YYYY - DD/MM/YYYY",
    );
  });

  it("formats an existing range", () => {
    render(
      <DateRangePicker
        label="Period"
        value={{ start: "2024-01-01", end: "2024-01-31" }}
        onChange={() => undefined}
      />,
    );

    expect(screen.getByRole("combobox")).toHaveValue("01/01/2024 - 31/01/2024");
  });

  it("opens the calendar dialog on calendar icon click", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker label="Period" />);

    expect(
      screen.queryByRole("dialog", { name: "Period" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Choose date range" }));

    expect(screen.getByRole("dialog", { name: "Period" })).toBeInTheDocument();
  });

  it("renders the calendar in a portal when disablePortal is false", () => {
    render(
      <DateRangePicker label="Period" defaultOpen disablePortal={false} />,
    );

    const dialog = screen.getByRole("dialog", { name: "Period" });
    // AnchoredLayer portal wrapper is a direct child of <body>.
    expect(dialog.parentElement?.parentElement).toBe(document.body);
  });

  it("closes on outside click by default", () => {
    render(<DateRangePicker label="Period" defaultOpen />);

    const dialog = screen.getByRole("dialog", { name: "Period" });
    fireEvent.mouseDown(dialog);
    expect(screen.getByRole("dialog", { name: "Period" })).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(
      screen.queryByRole("dialog", { name: "Period" }),
    ).not.toBeInTheDocument();
  });

  it("stays open on outside click when closeOnOutsideClick is false", () => {
    render(
      <DateRangePicker
        label="Period"
        defaultOpen
        closeOnOutsideClick={false}
      />,
    );

    fireEvent.mouseDown(document.body);

    expect(screen.getByRole("dialog", { name: "Period" })).toBeInTheDocument();
  });

  it("opens the calendar dialog on click", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker label="Period" />);

    expect(
      screen.queryByRole("dialog", { name: "Period" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("combobox"));

    expect(screen.getByRole("dialog", { name: "Period" })).toBeInTheDocument();
  });

  it("selects a start and end date and closes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <DateRangePicker label="Period" onChange={onChange} numberOfMonths={1} />,
    );

    await user.click(screen.getByRole("combobox"));

    await user.click(screen.getByText("10"));

    expect(onChange).toHaveBeenLastCalledWith({
      start: "2024-01-10",
      end: undefined,
    });

    await user.click(screen.getByText("20"));

    expect(onChange).toHaveBeenLastCalledWith({
      start: "2024-01-10",
      end: "2024-01-20",
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker label="Period" disabled />);

    await user.click(screen.getByRole("combobox"));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports a controlled open state", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <DateRangePicker
        label="Period"
        isOpen={false}
        onOpenChange={onOpenChange}
      />,
    );

    await user.click(screen.getByRole("combobox"));

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("DateRangePicker presets", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2024, 0, 15, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("computes relative presets", () => {
    const presets = getRelativeDateRangePresets();

    expect(presets[0]).toEqual({
      label: "Today",
      start: "2024-01-15",
      end: "2024-01-15",
    });
    expect(presets.find((preset) => preset.label === "Last 7 days")).toEqual({
      label: "Last 7 days",
      start: "2024-01-09",
      end: "2024-01-15",
    });
    expect(presets.find((preset) => preset.label === "Last month")).toEqual({
      label: "Last month",
      start: "2023-12-01",
      end: "2023-12-31",
    });
  });

  it("applies a preset and closes the dialog", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <DateRangePicker
        label="Period"
        presets={[
          { label: "This month", start: "2024-01-01", end: "2024-01-15" },
        ]}
        onChange={handleChange}
      />,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("button", { name: "This month" }));

    expect(handleChange).toHaveBeenCalledWith({
      start: "2024-01-01",
      end: "2024-01-15",
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
