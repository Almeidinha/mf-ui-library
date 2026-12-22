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
