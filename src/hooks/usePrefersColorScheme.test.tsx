import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { usePrefersColorScheme } from "./usePrefersColorScheme";

type MatchMediaListener = (event: MediaQueryListEvent) => void;

function installMatchMedia(initialMatches = false) {
  let matches = initialMatches;
  const listeners = new Set<MatchMediaListener>();

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addEventListener: (_: "change", listener: MatchMediaListener) => {
        listeners.add(listener);
      },
      removeEventListener: (_: "change", listener: MatchMediaListener) => {
        listeners.delete(listener);
      },
      addListener: (listener: MatchMediaListener) => {
        listeners.add(listener);
      },
      removeListener: (listener: MatchMediaListener) => {
        listeners.delete(listener);
      },
      dispatchEvent: () => true,
    })),
  });

  return {
    setMatches(nextMatches: boolean) {
      matches = nextMatches;
      const event = { matches: nextMatches } as MediaQueryListEvent;
      listeners.forEach((listener) => listener(event));
    },
  };
}

describe("usePrefersColorScheme", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns light when the user has no dark preference", () => {
    installMatchMedia(false);

    const { result } = renderHook(() => usePrefersColorScheme());

    expect(result.current).toBe("light");
  });

  it("returns dark when the user prefers a dark color scheme", () => {
    installMatchMedia(true);

    const { result } = renderHook(() => usePrefersColorScheme());

    expect(result.current).toBe("dark");
  });

  it("updates when the preference changes", () => {
    const controller = installMatchMedia(false);

    const { result } = renderHook(() => usePrefersColorScheme());

    act(() => {
      controller.setMatches(true);
    });

    expect(result.current).toBe("dark");
  });

  it("falls back to the provided scheme when matchMedia is unavailable", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: undefined,
    });

    const { result } = renderHook(() => usePrefersColorScheme("dark"));

    expect(result.current).toBe("dark");
  });
});
