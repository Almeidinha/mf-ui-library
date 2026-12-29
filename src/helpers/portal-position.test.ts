import { afterEach, describe, expect, it, vi } from "vitest";

import {
  computeAnchoredPosition,
  getCssAnchorPlacement,
} from "./portal-position";

const rect = {
  x: 100,
  y: 50,
  top: 50,
  left: 100,
  right: 200,
  bottom: 80,
  width: 100,
  height: 30,
  toJSON: () => ({}),
};

function createAnchor(): HTMLElement {
  const anchor = document.createElement("div");

  anchor.getBoundingClientRect = () => rect as DOMRect;

  return anchor;
}

describe("computeAnchoredPosition", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("aligns bottom-start to the left edge in LTR", () => {
    const position = computeAnchoredPosition({
      anchorEl: createAnchor(),
      placement: "bottom-start",
      offset: 4,
      panelWidth: 50,
    });

    expect(position).toEqual({ top: 84, left: 100 });
  });

  it("aligns bottom-start to the right edge in RTL", () => {
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      direction: "rtl",
    } as CSSStyleDeclaration);

    const position = computeAnchoredPosition({
      anchorEl: createAnchor(),
      placement: "bottom-start",
      offset: 4,
      panelWidth: 50,
    });

    expect(position).toEqual({ top: 84, left: 150 });
  });

  it("preserves fractional coordinates instead of rounding", () => {
    const anchor = document.createElement("div");
    anchor.getBoundingClientRect = () =>
      ({
        ...rect,
        top: 50.5,
        left: 100.5,
        bottom: 80.5,
        right: 200.5,
      }) as DOMRect;

    const position = computeAnchoredPosition({
      anchorEl: anchor,
      placement: "bottom-start",
      offset: 4,
      panelWidth: 50,
    });

    expect(position).toEqual({ top: 84.5, left: 100.5 });
  });

  it("does not resolve direction for physical placements", () => {
    const getComputedStyle = vi
      .spyOn(window, "getComputedStyle")
      .mockReturnValue({ direction: "rtl" } as CSSStyleDeclaration);

    const position = computeAnchoredPosition({
      anchorEl: createAnchor(),
      placement: "right",
      offset: 4,
      panelWidth: 50,
    });

    expect(position.left).toBe(204);
    expect(getComputedStyle).not.toHaveBeenCalled();
  });

  it("keeps physical left/right placements unchanged in RTL", () => {
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      direction: "rtl",
    } as CSSStyleDeclaration);

    const position = computeAnchoredPosition({
      anchorEl: createAnchor(),
      placement: "right",
      offset: 4,
      panelWidth: 50,
    });

    expect(position.left).toBe(204);
  });
});

describe("getCssAnchorPlacement", () => {
  it("maps bottom-start to physical insets in LTR", () => {
    expect(getCssAnchorPlacement("bottom-start", false)).toEqual({
      insets: {
        top: "anchor(bottom)",
        right: "auto",
        bottom: "auto",
        left: "anchor(left)",
      },
      fallbacks: ["--mf-bottom-end", "--mf-top-start", "--mf-top-end"],
      marginSide: "top",
      translate: "none",
    });
  });

  it("flips start/end alignment in RTL", () => {
    expect(getCssAnchorPlacement("bottom-start", true)).toEqual({
      insets: {
        top: "anchor(bottom)",
        right: "anchor(right)",
        bottom: "auto",
        left: "auto",
      },
      fallbacks: ["--mf-bottom-start", "--mf-top-end", "--mf-top-start"],
      marginSide: "top",
      translate: "none",
    });
  });

  it("maps top-end with a bottom margin", () => {
    const mapped = getCssAnchorPlacement("top-end", false);
    expect(mapped.insets.bottom).toBe("anchor(top)");
    expect(mapped.insets.right).toBe("anchor(right)");
    expect(mapped.marginSide).toBe("bottom");
    expect(mapped.fallbacks).toEqual([
      "--mf-top-start",
      "--mf-bottom-end",
      "--mf-bottom-start",
    ]);
  });

  it("centers side placements with the translate property", () => {
    const mapped = getCssAnchorPlacement("right", false);
    expect(mapped.insets.left).toBe("anchor(right)");
    expect(mapped.insets.top).toBe("anchor(center)");
    expect(mapped.marginSide).toBe("left");
    expect(mapped.translate).toBe("0 -50%");
    expect(mapped.fallbacks).toEqual([
      "--mf-right-start",
      "--mf-right-end",
      "--mf-left-center",
    ]);
  });

  it("maps left-start physically (no RTL flip on the block axis)", () => {
    const mapped = getCssAnchorPlacement("left-start", true);
    expect(mapped.insets.right).toBe("anchor(left)");
    expect(mapped.insets.top).toBe("anchor(top)");
    expect(mapped.marginSide).toBe("right");
    expect(mapped.fallbacks).toEqual([
      "--mf-left-end",
      "--mf-right-start",
      "--mf-right-end",
    ]);
  });
});
