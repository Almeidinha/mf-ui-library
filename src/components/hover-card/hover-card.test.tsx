import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";

import { HoverCard } from "./index";

function renderHoverCard(
  props: Partial<React.ComponentProps<typeof HoverCard>> = {},
) {
  return render(
    <HoverCard content={<a href="/details">Open details</a>} {...props}>
      <button type="button">Trigger</button>
    </HoverCard>,
  );
}

describe("HoverCard Tests", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens after the hover delay", () => {
    vi.useFakeTimers();
    renderHoverCard({ openDelay: 200 });

    fireEvent.mouseEnter(screen.getByRole("button", { name: "Trigger" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open details" }),
    ).toBeInTheDocument();
  });

  it("opens immediately on focus", () => {
    renderHoverCard({ openDelay: 5000 });

    fireEvent.focus(screen.getByRole("button", { name: "Trigger" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes on mouse leave", () => {
    renderHoverCard({ openDelay: 0, closeDelay: 0 });

    const trigger = screen.getByRole("button", { name: "Trigger" });
    fireEvent.mouseEnter(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.mouseLeave(trigger);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("stays open when the pointer moves into the card", () => {
    vi.useFakeTimers();
    renderHoverCard({ openDelay: 0, closeDelay: 150 });

    const trigger = screen.getByRole("button", { name: "Trigger" });
    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);
    fireEvent.mouseEnter(screen.getByRole("dialog"));

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes on escape", () => {
    renderHoverCard({ openDelay: 0 });

    fireEvent.mouseEnter(screen.getByRole("button", { name: "Trigger" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open when disabled", () => {
    renderHoverCard({ disabled: true, openDelay: 0 });

    fireEvent.mouseEnter(screen.getByRole("button", { name: "Trigger" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports a controlled open state", () => {
    renderHoverCard({ open: true });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trigger" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
});
