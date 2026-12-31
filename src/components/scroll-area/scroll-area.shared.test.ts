import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createElasticLatch,
  ELASTIC_MAX,
  elasticResist,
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

describe("elasticResist", () => {
  it("is zero inside the range", () => {
    expect(elasticResist(0, 720)).toBe(0);
    expect(elasticResist(360, 720)).toBe(0);
    expect(elasticResist(720, 720)).toBe(0);
  });

  it("signs overscroll at both ends", () => {
    expect(elasticResist(-60, 720)).toBeLessThan(0);
    expect(elasticResist(780, 720)).toBeGreaterThan(0);
  });

  it("applies diminishing returns and caps at ELASTIC_MAX", () => {
    const small = elasticResist(730, 720); // 10px overscroll
    const large = elasticResist(7200, 720); // 6480px overscroll

    expect(small).toBeGreaterThan(0);
    expect(large).toBeLessThanOrEqual(ELASTIC_MAX);
    // Doubling the overscroll less than doubles the offset.
    expect(elasticResist(740, 720)).toBeLessThan(small * 2);
  });
});

describe("createElasticLatch", () => {
  it("fires once per edge, then stays latched until re-armed", () => {
    const latch = createElasticLatch();

    expect(latch.tryFire("end")).toBe(true);
    expect(latch.tryFire("end")).toBe(false);
    expect(latch.tryFire("end")).toBe(false);

    latch.rearm("end");
    expect(latch.tryFire("end")).toBe(true);
  });

  it("tracks start and end independently", () => {
    const latch = createElasticLatch();

    expect(latch.tryFire("start")).toBe(true);
    expect(latch.tryFire("end")).toBe(true);
    expect(latch.tryFire("start")).toBe(false);

    latch.reset();
    expect(latch.tryFire("start")).toBe(true);
    expect(latch.tryFire("end")).toBe(true);
  });
});
