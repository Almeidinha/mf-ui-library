import { RefObject, useEffect, useRef } from "react";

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
  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }
    const pending: { frame: number | null } = { frame: null };
    const schedule = () => {
      if (pending.frame !== null) {
        return;
      }
      pending.frame = window.requestAnimationFrame(() => {
        pending.frame = null;
        callbackRef.current();
      });
    };
    // Capture also observes nested scroll containers without a second listener.
    window.addEventListener("scroll", schedule, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", schedule, { passive: true });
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
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      if (pending.frame !== null) {
        window.cancelAnimationFrame(pending.frame);
      }
    };
  }, [enabled, scrollContainerRef, anchorRef, panelRef]);
}
