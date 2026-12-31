export function isRtlElement(element: HTMLElement): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return window.getComputedStyle(element).direction === "rtl";
}

/**
 * `scrollLeft` is negative in RTL browsers, so normalize it to a positive
 * 0..max distance from the inline start.
 */
export function getNormalizedScrollLeft(element: HTMLElement): number {
  return isRtlElement(element)
    ? Math.abs(element.scrollLeft)
    : element.scrollLeft;
}

export function setNormalizedScrollLeft(
  element: HTMLElement,
  value: number,
): void {
  element.scrollLeft = isRtlElement(element) ? -value : value;
}

/** Maximum elastic overscroll distance in px while dragging past an end. */
export const ELASTIC_MAX = 48;

/**
 * Rubber-band resistance: overscroll beyond [0, max] is compressed with
 * diminishing returns and capped at ELASTIC_MAX, so the content follows
 * the thumb past the end but with growing resistance. Returns the signed
 * overscroll to apply (0 inside the range).
 */
export function elasticResist(target: number, max: number): number {
  const overscroll = target < 0 ? target : target > max ? target - max : 0;

  if (overscroll === 0) {
    return 0;
  }

  const resisted =
    (Math.abs(overscroll) / (Math.abs(overscroll) + 120)) * ELASTIC_MAX;

  return overscroll < 0 ? -resisted : resisted;
}

export type ElasticEdge = "start" | "end";

/**
 * One-shot latch for wheel-driven elastic overscroll, mirroring native
 * rubber-banding: the spring plays the first time a wheel gesture pushes
 * past an end, stays consumed while pinned at that end, and re-arms only
 * once the scroll position leaves the end (scroll away and back).
 */
export function createElasticLatch() {
  const spent = { start: false, end: false };

  return {
    /** True if the spring may fire for `edge` now (and spends it). */
    tryFire(edge: ElasticEdge): boolean {
      if (spent[edge]) {
        return false;
      }
      spent[edge] = true;
      return true;
    },
    /** Re-arm an edge once the position has left it. */
    rearm(edge: ElasticEdge) {
      spent[edge] = false;
    },
    reset() {
      spent.start = false;
      spent.end = false;
    },
  };
}
