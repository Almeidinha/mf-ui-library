import React, { useMemo } from "react";

function composeRefs<T>(
  refs: Array<React.Ref<T> | undefined>,
): React.RefCallback<T> {
  const state: { cleanup?: () => void } = {};
  const supportsCleanup = Number.parseInt(React.version, 10) >= 19;

  return (value) => {
    state.cleanup?.();
    state.cleanup = undefined;
    if (value === null) {
      return;
    }
    const cleanups = refs.map((ref) => {
      if (typeof ref === "function") {
        const cleanup = ref(value);
        return typeof cleanup === "function" ? cleanup : () => ref(null);
      }
      if (ref) {
        ref.current = value;
        return () => {
          ref.current = null;
        };
      }
      return undefined;
    });
    const cleanup = () => {
      cleanups.forEach((dispose) => dispose?.());
    };
    state.cleanup = cleanup;
    if (supportsCleanup) {
      return () => {
        if (state.cleanup === cleanup) {
          state.cleanup = undefined;
          cleanup();
        }
      };
    }
  };
}

export function useMergedRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  // The ref values themselves are dependencies; the rest-parameter array is new each render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => composeRefs(refs), refs);
}
