import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getNormalizedScrollLeft,
  setNormalizedScrollLeft,
} from "./scroll-area.shared";

function mockDirection(direction: "ltr" | "rtl") {
  vi.spyOn(window, "getComputedStyle").mockReturnValue({
    direction,
  } as CSSStyleDeclaration);
}

describe("scroll-area direction helpers", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reads scrollLeft as-is in LTR", () => {
    mockDirection("ltr");
    const element = document.createElement("div");
    element.scrollLeft = 40;

    expect(getNormalizedScrollLeft(element)).toBe(40);
  });

  it("normalizes negative RTL scrollLeft", () => {
    mockDirection("rtl");
    const element = document.createElement("div");
    element.scrollLeft = -40;

    expect(getNormalizedScrollLeft(element)).toBe(40);
  });

  it("writes negative scrollLeft in RTL", () => {
    mockDirection("rtl");
    const element = document.createElement("div");

    setNormalizedScrollLeft(element, 25);

    expect(element.scrollLeft).toBe(-25);
  });

  it("writes positive scrollLeft in LTR", () => {
    mockDirection("ltr");
    const element = document.createElement("div");

    setNormalizedScrollLeft(element, 25);

    expect(element.scrollLeft).toBe(25);
  });
});
