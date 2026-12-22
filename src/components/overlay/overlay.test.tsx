import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { Overlay } from "./index";

describe("Overlay Tests", () => {
  it("renders nothing when closed", () => {
    const { container } = render(<Overlay open={false}>Content</Overlay>);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders its children when open", () => {
    render(<Overlay open>Content</Overlay>);

    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("calls onOverlayClick only for clicks on the backdrop", () => {
    const handleOverlayClick = vi.fn();
    const { container } = render(
      <Overlay open onOverlayClick={handleOverlayClick}>
        <div>Panel content</div>
      </Overlay>,
    );

    fireEvent.click(screen.getByText("Panel content"));
    expect(handleOverlayClick).not.toHaveBeenCalled();

    fireEvent.click(container.firstElementChild as HTMLElement);
    expect(handleOverlayClick).toHaveBeenCalledTimes(1);
  });

  it("locks body scroll while open and restores it on unmount", () => {
    const { unmount } = render(
      <Overlay open lockBodyScroll>
        Content
      </Overlay>,
    );

    expect(document.body.style.overflow).toBe("hidden");

    unmount();

    expect(document.body.style.overflow).toBe("");
  });

  it("supports a transparent overlay without padding", () => {
    const { container } = render(
      <Overlay open transparent padded={false}>
        Content
      </Overlay>,
    );

    const style = getComputedStyle(container.firstElementChild as HTMLElement);
    expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(style.paddingTop).toBe("0px");
  });
});
