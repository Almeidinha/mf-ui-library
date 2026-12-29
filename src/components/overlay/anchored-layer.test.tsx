import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it } from "vitest";

import { AnchoredLayer } from "./anchored-layer";

function Harness({ open }: { open: boolean }) {
  const anchorRef = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <button ref={anchorRef} type="button">
        Anchor
      </button>
      <AnchoredLayer
        open={open}
        disablePortal={false}
        anchorRef={anchorRef}
        placement="bottom-start"
        offset={4}
      >
        <div>Panel</div>
      </AnchoredLayer>
    </>
  );
}

function stubAnchorRect(
  rect: Partial<{ top: number; left: number; width: number; height: number }>,
) {
  const anchor = screen.getByRole("button", { name: "Anchor" });
  const full = {
    x: rect.left ?? 100,
    y: rect.top ?? 100,
    top: rect.top ?? 100,
    left: rect.left ?? 100,
    width: rect.width ?? 100,
    height: rect.height ?? 40,
    right: (rect.left ?? 100) + (rect.width ?? 100),
    bottom: (rect.top ?? 100) + (rect.height ?? 40),
    toJSON: () => ({}),
  };
  anchor.getBoundingClientRect = () => full as DOMRect;
  return anchor;
}

describe("AnchoredLayer positioning", () => {
  it("positions the panel with a transform from a 0,0 origin", () => {
    const { rerender } = render(<Harness open={false} />);
    stubAnchorRect({ top: 100, left: 100 });
    rerender(<Harness open />);

    const panel = screen.getByText("Panel").parentElement as HTMLElement;
    expect(panel.style.position).toBe("fixed");
    expect(panel.style.top).toBe("0px");
    expect(panel.style.left).toBe("0px");
    expect(panel.style.transform).toBe("translate3d(100px, 144px, 0)");
    expect(panel.style.visibility).toBe("");
  });

  it("hides the panel when the anchor center leaves the viewport", () => {
    const { rerender } = render(<Harness open={false} />);
    stubAnchorRect({ top: -200, left: 100 });
    rerender(<Harness open />);

    const panel = screen.getByText("Panel").parentElement as HTMLElement;
    expect(panel.style.visibility).toBe("hidden");
  });

  it("keeps the panel visible while the anchor center is in the viewport", () => {
    const { rerender } = render(<Harness open={false} />);
    stubAnchorRect({ top: -20, left: 100, height: 40 });
    rerender(<Harness open />);

    const panel = screen.getByText("Panel").parentElement as HTMLElement;
    expect(panel.style.visibility).toBe("");
  });
});
