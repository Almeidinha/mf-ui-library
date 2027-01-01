import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getEdgeEnabledIndex,
  getInlineMenuOffset,
  getNextEnabledIndex,
} from "./utils";

const options = [
  { label: "A", value: "a" },
  { label: "B", value: "b", disabled: true },
  { label: "C", value: "c" },
  { label: "D", value: "d", disabled: true },
  { label: "E", value: "e" },
];

describe("enabled navigation helpers", () => {
  it("steps over disabled options and wraps", () => {
    expect(getNextEnabledIndex(options, 0, 1)).toBe(2);
    expect(getNextEnabledIndex(options, 2, 1)).toBe(4);
    expect(getNextEnabledIndex(options, 4, 1)).toBe(0);
    expect(getNextEnabledIndex(options, 0, -1)).toBe(4);
  });

  it("starts from an edge when there is no current index", () => {
    expect(getNextEnabledIndex(options, undefined, 1)).toBe(0);
    expect(getNextEnabledIndex(options, undefined, -1)).toBe(4);
    expect(getNextEnabledIndex(options, 1, 1)).toBe(2);
  });

  it("returns undefined when everything is disabled", () => {
    const allDisabled = options.map((o) => ({ ...o, disabled: true }));
    expect(getNextEnabledIndex(allDisabled, 0, 1)).toBeUndefined();
    expect(getEdgeEnabledIndex(allDisabled, "first")).toBeUndefined();
  });

  it("finds first/last enabled indexes", () => {
    expect(getEdgeEnabledIndex(options, "first")).toBe(0);
    expect(getEdgeEnabledIndex(options, "last")).toBe(4);
  });
});

describe("getInlineMenuOffset", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function stubViewportHeight(height: number) {
    Object.defineProperty(window, "innerHeight", {
      value: height,
      configurable: true,
    });
  }

  it("uses a symmetric 4px gap below and above", () => {
    stubViewportHeight(800);
    const anchorRect = { top: 200, bottom: 244 };

    expect(
      getInlineMenuOffset({ anchorRect, menuHeight: 190, preferred: "bottom" }),
    ).toEqual({ top: "4px", effectivePosition: "bottom" });

    expect(
      getInlineMenuOffset({ anchorRect, menuHeight: 190, preferred: "top" }),
    ).toEqual({ top: "-238px", effectivePosition: "top" });
  });

  it("auto flips above when there is no room below", () => {
    stubViewportHeight(800);

    expect(
      getInlineMenuOffset({
        anchorRect: { top: 700, bottom: 744 },
        menuHeight: 190,
        preferred: "auto",
      }),
    ).toEqual({ top: "-238px", effectivePosition: "top" });

    expect(
      getInlineMenuOffset({
        anchorRect: { top: 100, bottom: 144 },
        menuHeight: 190,
        preferred: "auto",
      }),
    ).toEqual({ top: "4px", effectivePosition: "bottom" });
  });
});
