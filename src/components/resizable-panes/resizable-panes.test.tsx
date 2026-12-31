import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, vi } from "vitest";

import { ResizablePanes, ResizablePanesProps } from "./index";

function renderPanes(props: Partial<ResizablePanesProps> = {}) {
  return render(
    <div style={{ width: 1000, height: 400 }}>
      <ResizablePanes
        first={<div>Filters</div>}
        second={<div>Results</div>}
        {...props}
      />
    </div>,
  );
}

function mockDirection(direction: "ltr" | "rtl") {
  const original = window.getComputedStyle.bind(window);

  vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
    const style = original(element);

    return new Proxy(style, {
      get(target, property, receiver) {
        if (property === "direction") {
          return direction;
        }

        const value = Reflect.get(target, property, receiver) as unknown;

        return typeof value === "function"
          ? (value as (...args: unknown[]) => unknown).bind(target)
          : value;
      },
    });
  });
}

describe("ResizablePanes Tests", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders both panes and an accessible separator", () => {
    renderPanes();

    expect(screen.getByText("Filters")).toBeInTheDocument();
    expect(screen.getByText("Results")).toBeInTheDocument();

    const separator = screen.getByRole("separator", { name: "Resize panes" });
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator).toHaveAttribute("aria-valuenow", "30");
    expect(separator).toHaveAttribute("aria-valuemin", "10");
    expect(separator).toHaveAttribute("aria-valuemax", "90");
  });

  it("resizes with the keyboard", async () => {
    const user = userEvent.setup();
    const handleSizeChange = vi.fn();
    renderPanes({ onSizeChange: handleSizeChange });

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(handleSizeChange).toHaveBeenCalledWith(32);
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "32",
    );

    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(handleSizeChange).toHaveBeenLastCalledWith(42);
  });

  it("reverses horizontal arrows in RTL", async () => {
    mockDirection("rtl");
    const user = userEvent.setup();
    const handleSizeChange = vi.fn();
    renderPanes({ onSizeChange: handleSizeChange });

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(handleSizeChange).toHaveBeenCalledWith(28);
  });

  it("supports Home and End", async () => {
    const user = userEvent.setup();
    renderPanes();

    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "90",
    );

    await user.keyboard("{Home}");
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "10",
    );
  });

  it("supports vertical layouts", async () => {
    const user = userEvent.setup();
    renderPanes({ direction: "vertical" });

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");

    await user.tab();
    await user.keyboard("{ArrowDown}");

    expect(separator).toHaveAttribute("aria-valuenow", "32");
  });

  it("does not change a controlled size internally", async () => {
    const user = userEvent.setup();
    const handleSizeChange = vi.fn();
    renderPanes({ size: 50, onSizeChange: handleSizeChange });

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(handleSizeChange).toHaveBeenCalledWith(52);
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "50",
    );
  });

  it("resets to the default size on double click", async () => {
    const user = userEvent.setup();
    renderPanes({ defaultSize: 25 });

    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "27",
    );

    fireEvent.doubleClick(screen.getByRole("separator"));
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "25",
    );
  });

  it("resizes by dragging", () => {
    const handleSizeChange = vi.fn();
    renderPanes({ onSizeChange: handleSizeChange });

    const separator = screen.getByRole("separator");
    const root = separator.parentElement as HTMLElement;

    vi.spyOn(root, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 400,
      width: 1000,
      height: 400,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.pointerDown(separator, { clientX: 300, clientY: 100 });
    fireEvent.pointerMove(window, { clientX: 400, clientY: 100 });
    fireEvent.pointerUp(window);

    expect(handleSizeChange).toHaveBeenCalledWith(40);
  });

  it("persists the size", async () => {
    const user = userEvent.setup();
    const { unmount } = renderPanes({ storageKey: "panes-size" });

    await user.tab();
    await user.keyboard("{ArrowRight}");
    unmount();

    renderPanes({ storageKey: "panes-size" });

    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "32",
    );
  });

  it("exposes the size as percentage text", () => {
    renderPanes();

    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuetext",
      "30%",
    );
  });

  it("normalizes inverted and fractional bounds", () => {
    renderPanes({ minSize: 80.9, maxSize: 20.2 });

    const separator = screen.getByRole("separator");
    // Sorted + truncated (and never collapsed): 20..80.
    expect(separator).toHaveAttribute("aria-valuemin", "20");
    expect(separator).toHaveAttribute("aria-valuemax", "80");
  });

  it("clamps a stale stored size into the current bounds", () => {
    window.localStorage.setItem("panes-size", "95");

    renderPanes({ storageKey: "panes-size" });

    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "90",
    );
  });

  it("resets double-click to the clamped default", async () => {
    const user = userEvent.setup();
    renderPanes({ defaultSize: 120 });

    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "88",
    );

    fireEvent.doubleClick(screen.getByRole("separator"));
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-valuenow",
      "90",
    );
  });

  it("is not focusable or resizable when disabled", async () => {
    const user = userEvent.setup();
    const handleSizeChange = vi.fn();
    renderPanes({ disabled: true, onSizeChange: handleSizeChange });

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("tabindex", "-1");

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(handleSizeChange).not.toHaveBeenCalled();
  });
});
