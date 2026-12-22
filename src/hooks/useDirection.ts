import { RefObject, useLayoutEffect, useRef, useState } from "react";

export type Direction = "ltr" | "rtl";

/**
 * Returns a ref and the resolved writing direction of that element.
 * Useful for components that compute offsets in JavaScript.
 */
export function useDirection<T extends HTMLElement = HTMLElement>(): [
  RefObject<T | null>,
  Direction,
] {
  const ref = useRef<T>(null);
  const [direction, setDirection] = useState<Direction>("ltr");

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element || typeof window === "undefined") {
      return;
    }

    // Measuring the mounted DOM is an external-system read.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDirection(
      window.getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr",
    );
  }, []);

  return [ref, direction];
}
