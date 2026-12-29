import {
  RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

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
  // Layout effect (not passive) so the latest callback is in place before
  // the browser can fire the next scroll/resize after this commit.
  useLayoutEffect(() => {
    callbackRef.current = onReposition;
  });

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

  const observerRef = useRef<ResizeObserver | null>(null);
  const observedRef = useRef<Set<HTMLElement>>(new Set());

  // Reconcile after every commit: ref `.current` values can swap (element
  // replaced) without the ref objects changing identity, so a one-time
  // snapshot would keep observing the detached node and miss the new one.
  useLayoutEffect(() => {
    if (!enabled || typeof window === "undefined") {
      if (observedRef.current.size > 0) {
        observerRef.current?.disconnect();
        observedRef.current.clear();
      }
      return;
    }
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    observerRef.current ??= new ResizeObserver(schedule);
    const observer = observerRef.current;
    const desired = new Set(
      [
        anchorRef?.current,
        panelRef?.current,
        scrollContainerRef?.current,
      ].filter((element): element is HTMLElement => !!element),
    );
    observedRef.current.forEach((element) => {
      if (!desired.has(element)) {
        observer.unobserve?.(element);
        observedRef.current.delete(element);
      }
    });
    desired.forEach((element) => {
      if (!observedRef.current.has(element)) {
        observer.observe(element);
        observedRef.current.add(element);
      }
    });
  });

  useEffect(() => {
    const observer = observerRef.current;
    const observed = observedRef.current;
    return () => {
      observer?.disconnect();
      observerRef.current = null;
      observed.clear();
    };
  }, []);
}
