import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Carousel } from "./index";

function getSlides(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll('[aria-roledescription="slide"]'),
  );
}

function renderCarousel(
  props: Partial<React.ComponentProps<typeof Carousel>> = {},
) {
  return render(
    <Carousel {...props}>
      <div>First</div>
      <div>Second</div>
      <div>Third</div>
    </Carousel>,
  );
}

describe("Carousel Tests", () => {
  it("renders a carousel region with accessible slides", () => {
    const { container } = renderCarousel();

    expect(screen.getByRole("region", { name: "Carousel" })).toHaveAttribute(
      "aria-roledescription",
      "carousel",
    );

    const slides = getSlides(container);
    expect(slides).toHaveLength(3);
    expect(slides[0]).toHaveAttribute("aria-label", "1 of 3");
    expect(slides[0]).not.toHaveAttribute("aria-hidden", "true");
    expect(slides[1]).toHaveAttribute("aria-hidden", "true");
  });

  it("moves between slides with the arrows", async () => {
    const user = userEvent.setup();
    const handleIndexChange = vi.fn();
    const { container } = renderCarousel({
      onIndexChange: handleIndexChange,
      loop: false,
    });

    await user.click(screen.getByRole("button", { name: "Next slide" }));

    expect(handleIndexChange).toHaveBeenCalledWith(1);
    expect(getSlides(container)[1]).not.toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(handleIndexChange).toHaveBeenLastCalledWith(0);
  });

  it("wraps around when looping", async () => {
    const user = userEvent.setup();
    const handleIndexChange = vi.fn();
    renderCarousel({ onIndexChange: handleIndexChange });

    await user.click(screen.getByRole("button", { name: "Previous slide" }));

    expect(handleIndexChange).toHaveBeenCalledWith(2);
  });

  it("does not wrap when loop is disabled", async () => {
    const user = userEvent.setup();
    const handleIndexChange = vi.fn();
    renderCarousel({
      onIndexChange: handleIndexChange,
      loop: false,
    });

    await user.click(screen.getByRole("button", { name: "Previous slide" }));

    expect(handleIndexChange).not.toHaveBeenCalled();
  });

  it("navigates with the indicators", async () => {
    const user = userEvent.setup();
    const handleIndexChange = vi.fn();
    renderCarousel({ onIndexChange: handleIndexChange });

    const indicator = screen.getByRole("button", { name: "Go to slide 3" });
    expect(indicator).toBeInTheDocument();

    await user.click(indicator);

    expect(handleIndexChange).toHaveBeenCalledWith(2);
  });

  it("marks the active indicator", () => {
    renderCarousel();

    expect(
      screen.getByRole("button", { name: "Go to slide 1" }),
    ).toHaveAttribute("aria-current", "true");
    expect(
      screen.getByRole("button", { name: "Go to slide 2" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("respects a controlled index", async () => {
    const user = userEvent.setup();
    const handleIndexChange = vi.fn();
    const { container } = renderCarousel({
      index: 1,
      onIndexChange: handleIndexChange,
    });

    expect(getSlides(container)[1]).not.toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: "Next slide" }));

    expect(handleIndexChange).toHaveBeenCalledWith(2);
    expect(getSlides(container)[1]).not.toHaveAttribute("aria-hidden", "true");
  });

  it("hides the arrows and indicators", () => {
    renderCarousel({ showArrows: false, showIndicators: false });

    expect(
      screen.queryByRole("button", { name: "Next slide" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Go to slide 2" }),
    ).not.toBeInTheDocument();
  });
});
