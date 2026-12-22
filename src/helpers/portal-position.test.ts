import { afterEach, describe, expect, it, vi } from "vitest";

import { computeAnchoredPosition } from "./portal-position";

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
