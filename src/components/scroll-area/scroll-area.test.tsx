import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { vi } from "vitest";

import { ScrollArea } from "./index";

describe("ScrollArea Tests", () => {
  it("renders children and forwards root props", () => {
    render(
      <ScrollArea data-testid="scroll-area" className="custom-area">
        <p>Scrollable content</p>
      </ScrollArea>,
    );

    expect(screen.getByText("Scrollable content")).toBeInTheDocument();
    expect(screen.getByTestId("scroll-area")).toHaveClass("custom-area");
  });

  it("applies max height and width", () => {
    render(
      <ScrollArea data-testid="scroll-area" maxHeight={200} maxWidth="50%">
        Content
      </ScrollArea>,
    );

    expect(screen.getByTestId("scroll-area")).toHaveStyle({
      maxHeight: "200px",
      maxWidth: "50%",
    });
  });

  it("exposes the viewport ref and reports scroll events", () => {
    const ref = createRef<HTMLDivElement>();
    const handleScroll = vi.fn();

    render(
      <ScrollArea ref={ref} onScroll={handleScroll}>
        Content
      </ScrollArea>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);

    fireEvent.scroll(ref.current as HTMLDivElement);

    expect(handleScroll).toHaveBeenCalledTimes(1);
  });

  it("enables smooth scrolling when requested", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <ScrollArea ref={ref} smoothScroll>
        Content
      </ScrollArea>,
    );

    expect(getComputedStyle(ref.current as HTMLDivElement).scrollBehavior).toBe(
      "smooth",
    );
  });
});
