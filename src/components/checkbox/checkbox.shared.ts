import { RefObject, useEffect, useLayoutEffect } from "react";

export function nextCheckboxState(current: boolean | undefined) {
  return current === false ? true : current === true ? undefined : false;
}

// Avoid the SSR warning: the DOM flag has to be set before paint on the client.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useCheckboxIndeterminate(
  ref: RefObject<HTMLInputElement | null>,
  enabled: boolean,
  checked: boolean | undefined,
) {
  useIsomorphicLayoutEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    const nextIndeterminate = enabled && checked === undefined;

    // Setting the DOM property is cheap, but avoid touching it when it
    // didn't change: that is the common case on every render.
    if (node.indeterminate !== nextIndeterminate) {
      node.indeterminate = nextIndeterminate;
    }
  }, [ref, enabled, checked]);
}
