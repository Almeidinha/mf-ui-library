import { RefObject, useEffect } from "react";

export function nextCheckboxState(current: boolean | undefined) {
  return current === false ? true : current === true ? undefined : false;
}

export function useCheckboxIndeterminate(
  ref: RefObject<HTMLInputElement | null>,
  enabled: boolean,
  checked: boolean | undefined,
) {
  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = enabled && checked === undefined;
    }
  }, [ref, enabled, checked]);
}
