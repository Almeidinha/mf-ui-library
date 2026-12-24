import { RefObject, useCallback, useEffect, useRef } from "react";

import { useWindowEvent } from "./useWindowEvent";

type UseRepositionOnScrollArgs = {
  enabled: boolean;
  onReposition: () => void;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  anchorRef?: RefObject<HTMLElement | null>;
  panelRef?: RefObject<HTMLElement | null>;
};

export function useRepositionOnScroll({
  enabled,
  onReposition,
  scrollContainerRef,
  anchorRef,
  panelRef,
}: UseRepositionOnScrollArgs) {
  const callbackRef = useRef(onReposition);
  useEffect(() => {
    callbackRef.current = onReposition;
  }, [onReposition]);

  const pendingFrameRef = useRef<number | null>(null);

  const schedule = useCallback(() => {
    if (pendingFrameRef.current !== null) {
      return;
    }
    pendingFrameRef.current = window.requestAnimationFrame(() => {
      pendingFrameRef.current = null;
      callbackRef.current();
    });
  }, []);

  // Capture also observes nested scroll containers without a second listener.
  useWindowEvent("scroll", schedule, enabled, {
    capture: true,
    passive: true,
  });
  useWindowEvent("resize", schedule, enabled, { passive: true });

  // Cancel a pending frame when disabled or unmounted.
  useEffect(() => {
    return () => {
      if (pendingFrameRef.current !== null) {
        window.cancelAnimationFrame(pendingFrameRef.current);
        pendingFrameRef.current = null;
      }
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    new Set([
      anchorRef?.current,
      panelRef?.current,
      scrollContainerRef?.current,
    ]).forEach((element) => {
      if (element) {
        observer?.observe(element);
      }
    });
    return () => {
      observer?.disconnect();
    };
  }, [enabled, scrollContainerRef, anchorRef, panelRef, schedule]);
}
