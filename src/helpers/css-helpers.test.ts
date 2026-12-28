import { describe, expect, it } from "vitest";

import { toCssSize } from "./css-helpers";

describe("toCssSize", () => {
  it("converts numbers to pixel values", () => {
    expect(toCssSize(400)).toBe("400px");
    expect(toCssSize(0)).toBe("0px");
  });

  it("treats bare numeric strings as pixel values", () => {
    expect(toCssSize("400")).toBe("400px");
    expect(toCssSize(" 12.5 ")).toBe("12.5px");
  });

  it("passes through strings that already carry a unit or expression", () => {
    expect(toCssSize("400px")).toBe("400px");
    expect(toCssSize("50%")).toBe("50%");
    expect(toCssSize("10rem")).toBe("10rem");
    expect(toCssSize("calc(100% - 16px)")).toBe("calc(100% - 16px)");
    expect(toCssSize("max-content")).toBe("max-content");
  });

  it("falls back when no value is given", () => {
    expect(toCssSize(undefined, 280)).toBe("280px");
    expect(toCssSize(undefined, "100%")).toBe("100%");
    expect(toCssSize(undefined)).toBe("auto");
  });
});
