import "@testing-library/jest-dom";

import { toHaveNoViolations } from "jest-axe";
import { expect } from "vitest";

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}

    unobserve() {}

    disconnect() {}
  };
}

expect.extend(toHaveNoViolations);
