import { Borders, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { clamp } from "helpers/numbers";
import { useWindowEvent } from "hooks/useWindowEvent";
import React, {
  type ComponentPropsWithoutRef,
  forwardRef,
  memo,
  type UIEvent,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { css, styled } from "styled-components";

import {
  createElasticLatch,
  elasticResist,
  getNormalizedScrollLeft,
  isRtlElement,
} from "./scroll-area.shared";

export type ScrollAreaProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "children" | "onScroll"
> & {
  children: React.ReactNode;
  maxHeight?: number | string;
  maxWidth?: number | string;
  autoHideDelay?: number;
  scrollbarSize?: number;
  alwaysShowScrollbar?: boolean;
  smoothScroll?: boolean;
  overlayScrollbar?: boolean;
  onScroll?: (event: UIEvent<HTMLDivElement>) => void;
};

type DragAxis = "x" | "y" | null;

const Root = styled.div<{
  $maxHeight?: number | string;
  $maxWidth?: number | string;
}>`
  position: relative;
  width: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;

  ${({ $maxHeight }) =>
    $maxHeight !== undefined &&
    css`
      max-height: ${typeof $maxHeight === "number"
        ? `${$maxHeight}px`
        : $maxHeight};
    `}

  ${({ $maxWidth }) =>
    $maxWidth !== undefined &&
    css`
      max-width: ${typeof $maxWidth === "number"
        ? `${$maxWidth}px`
        : $maxWidth};
    `}
`;

const Viewport = styled.div<{
  $smoothScroll: boolean;
  $maxHeight?: number | string;
  $maxWidth?: number | string;
  $overlayScrollbar: boolean;
  $hasVerticalScrollbar: boolean;
  $hasHorizontalScrollbar: boolean;
  $scrollbarSize: number;
  $elasticX: number;
  $elasticY: number;
  $elasticDragging: boolean;
}>`
  width: 100%;
  overflow: auto;
  min-width: 0;
  min-height: 0;
  /* Elastic overscroll: the viewport content is nudged past the end while
     dragging and springs back on release. The transition is disabled
     while dragging (offset tracks the pointer 1:1) and animates the
     snap-back on release. */
  translate: ${({ $elasticX, $elasticY }) =>
    $elasticX !== 0 || $elasticY !== 0
      ? `${$elasticX}px ${$elasticY}px`
      : "none"};
  transition: ${({ $elasticDragging }) =>
    $elasticDragging
      ? "none"
      : "translate 240ms cubic-bezier(0.22, 1, 0.36, 1)"};
  scroll-behavior: ${({ $smoothScroll }) =>
    $smoothScroll ? "smooth" : "auto"};

  ${({ $maxHeight }) =>
    $maxHeight !== undefined &&
    css`
      max-height: ${typeof $maxHeight === "number"
        ? `${$maxHeight}px`
        : $maxHeight};
    `}

  ${({ $maxWidth }) =>
    $maxWidth !== undefined &&
    css`
      max-width: ${typeof $maxWidth === "number"
        ? `${$maxWidth}px`
        : $maxWidth};
    `}

  ${({ $overlayScrollbar, $hasVerticalScrollbar, $scrollbarSize }) =>
    !$overlayScrollbar &&
    $hasVerticalScrollbar &&
    css`
      padding-inline-end: ${$scrollbarSize + 8}px;
    `}

  ${({ $overlayScrollbar, $hasHorizontalScrollbar, $scrollbarSize }) =>
    !$overlayScrollbar &&
    $hasHorizontalScrollbar &&
    css`
      padding-bottom: ${$scrollbarSize + 8}px;
    `}

  box-sizing: border-box;

  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
    display: none;
  }
`;

const Track = styled.div.attrs<{
  $axis: "x" | "y";
  $visible: boolean;
  $size: number;
  $overlayScrollbar: boolean;
}>(({ $axis, $visible, $size, $overlayScrollbar }) => ({
  style:
    $axis === "y"
      ? {
          top: $overlayScrollbar ? 4 : 0,
          insetInlineEnd: $overlayScrollbar ? 4 : 0,
          bottom: $overlayScrollbar ? 4 : 0,
          width: $size,
          opacity: $visible ? 1 : 0,
        }
      : {
          insetInlineStart: $overlayScrollbar ? 4 : 0,
          insetInlineEnd: $overlayScrollbar ? 4 : 0,
          bottom: $overlayScrollbar ? 4 : 0,
          height: $size,
          opacity: $visible ? 1 : 0,
        },
}))`
  position: absolute;
  z-index: 2;
  transition: opacity 160ms ease;
  pointer-events: none;
`;

const Thumb = styled.div.attrs<{
  $axis: "x" | "y";
  $offset: number;
  $length: number;
  $size: number;
  $dragging: boolean;
}>(({ $axis, $offset, $length, $size }) => ({
  style:
    $axis === "y"
      ? {
          top: $offset,
          insetInlineEnd: 0,
          width: $size,
          height: $length,
        }
      : {
          insetInlineStart: $offset,
          bottom: 0,
          height: $size,
          width: $length,
        },
}))`
  position: absolute;
  border-radius: ${Radii.pill};
  background: ${Borders.Default.Active};
  pointer-events: auto;
  cursor: pointer;
  user-select: none;
  touch-action: none;
  transition: background 160ms ease;

  &:hover {
    background: ${TextColors.Muted};
  }

  ${({ $dragging }) =>
    $dragging &&
    css`
      background: ${TextColors.Default};
    `}
`;

const ScrollAreaImpl = forwardRef<HTMLDivElement, ScrollAreaProps>(
  function ScrollArea(
    {
      children,
      className,
      style,
      maxHeight,
      maxWidth,
      autoHideDelay = 700,
      scrollbarSize = 8,
      smoothScroll = true,
      alwaysShowScrollbar = false,
      overlayScrollbar = true,
      onScroll,
      ...rootProps
    }: ScrollAreaProps,
    ref,
  ) {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const hideTimerRef = useRef<number | null>(null);

    const dragAxisRef = useRef<DragAxis>(null);
    const dragStartPointerRef = useRef(0);
    const dragStartScrollRef = useRef(0);
    const dragRtlRef = useRef(false);

    const [isHovered, setIsHovered] = useState(false);
    const [isScrolling, setIsScrolling] = useState(false);
    const [isDraggingX, setIsDraggingX] = useState(false);
    const [isDraggingY, setIsDraggingY] = useState(false);
    // Elastic overscroll offset (px) applied to the viewport while the
    // thumb is dragged past either end; springs back to 0 on release.
    const [elasticX, setElasticX] = useState(0);
    const [elasticY, setElasticY] = useState(0);
    // Wheel-spring latches (one per axis end) + timers for the release.
    const latchXRef = useRef(createElasticLatch());
    const latchYRef = useRef(createElasticLatch());
    const latchRefFor = useCallback(
      (axis: "x" | "y") =>
        axis === "y" ? latchYRef.current : latchXRef.current,
      [],
    );

    const [metrics, setMetrics] = useState({
      scrollTop: 0,
      scrollLeft: 0,
      scrollHeight: 1,
      scrollWidth: 1,
      clientHeight: 1,
      clientWidth: 1,
    });

    useImperativeHandle(ref, () => viewportRef.current as HTMLDivElement, []);

    const updateMetrics = useCallback(() => {
      const el = viewportRef.current;
      if (!el) {
        return;
      }

      setMetrics({
        scrollTop: el.scrollTop,
        scrollLeft: getNormalizedScrollLeft(el),
        scrollHeight: el.scrollHeight,
        scrollWidth: el.scrollWidth,
        clientHeight: el.clientHeight,
        clientWidth: el.clientWidth,
      });
    }, []);

    useLayoutEffect(() => {
      updateMetrics();
    }, [children, updateMetrics]);

    useEffect(() => {
      const el = viewportRef.current;
      if (!el) {
        return;
      }

      updateMetrics();

      const resizeObserver = new ResizeObserver(() => {
        updateMetrics();
      });

      resizeObserver.observe(el);

      const contentChild = el.firstElementChild;
      if (contentChild instanceof HTMLElement) {
        resizeObserver.observe(contentChild);
      }

      return () => {
        resizeObserver.disconnect();
      };
    }, [updateMetrics, children]);

    useWindowEvent("resize", updateMetrics);

    const clearHideTimer = useCallback(() => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    }, []);

    // Visibility state lives in a ref so scheduleHide never reads stale
    // hover/drag flags (the leave handler used to bail out because the
    // state update hadn't flushed, leaving the scrollbar stuck visible).
    const visibilityRef = useRef({
      alwaysShow: alwaysShowScrollbar,
      hovered: false,
      draggingX: false,
      draggingY: false,
    });
    useLayoutEffect(() => {
      visibilityRef.current = {
        alwaysShow: alwaysShowScrollbar,
        hovered: isHovered,
        draggingX: isDraggingX,
        draggingY: isDraggingY,
      };
    }, [alwaysShowScrollbar, isDraggingX, isDraggingY, isHovered]);

    const scheduleHide = useCallback(() => {
      clearHideTimer();

      const { alwaysShow, hovered, draggingX, draggingY } =
        visibilityRef.current;
      if (alwaysShow || hovered || draggingX || draggingY) {
        return;
      }

      hideTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, autoHideDelay);
    }, [autoHideDelay, clearHideTimer]);

    const handleScroll = useCallback(
      (event: UIEvent<HTMLDivElement>) => {
        updateMetrics();
        setIsScrolling(true);
        scheduleHide();
        onScroll?.(event);
      },
      [onScroll, scheduleHide, updateMetrics],
    );

    const verticalOverflow = metrics.scrollHeight > metrics.clientHeight + 1;
    const horizontalOverflow = metrics.scrollWidth > metrics.clientWidth + 1;

    const verticalTrackLength = Math.max(metrics.clientHeight - 8, 0);
    const horizontalTrackLength = Math.max(metrics.clientWidth - 8, 0);

    const verticalThumbLength = verticalOverflow
      ? clamp(
          (metrics.clientHeight / metrics.scrollHeight) * verticalTrackLength,
          24,
          verticalTrackLength,
        )
      : 0;

    const horizontalThumbLength = horizontalOverflow
      ? clamp(
          (metrics.clientWidth / metrics.scrollWidth) * horizontalTrackLength,
          24,
          horizontalTrackLength,
        )
      : 0;

    const maxVerticalThumbOffset = Math.max(
      verticalTrackLength - verticalThumbLength,
      0,
    );
    const maxHorizontalThumbOffset = Math.max(
      horizontalTrackLength - horizontalThumbLength,
      0,
    );

    const verticalThumbOffset =
      metrics.scrollHeight <= metrics.clientHeight
        ? 0
        : (metrics.scrollTop / (metrics.scrollHeight - metrics.clientHeight)) *
          maxVerticalThumbOffset;

    const horizontalThumbOffset =
      metrics.scrollWidth <= metrics.clientWidth
        ? 0
        : (metrics.scrollLeft / (metrics.scrollWidth - metrics.clientWidth)) *
          maxHorizontalThumbOffset;

    const showScrollbar = useMemo(() => {
      if (alwaysShowScrollbar) {
        return true;
      }
      return isHovered || isScrolling || isDraggingX || isDraggingY;
    }, [alwaysShowScrollbar, isDraggingX, isDraggingY, isHovered, isScrolling]);

    const handleMouseEnter = useCallback(() => {
      visibilityRef.current.hovered = true;
      clearHideTimer();
      setIsHovered(true);
      setIsScrolling(true);
    }, [clearHideTimer]);

    const handleMouseLeave = useCallback(() => {
      visibilityRef.current.hovered = false;
      setIsHovered(false);
      scheduleHide();
    }, [scheduleHide]);

    const startDrag = useCallback(
      (axis: "x" | "y", clientX: number, clientY: number) => {
        const el = viewportRef.current;
        if (!el) {
          return;
        }

        dragAxisRef.current = axis;
        dragStartPointerRef.current = axis === "y" ? clientY : clientX;
        dragStartScrollRef.current =
          axis === "y" ? el.scrollTop : getNormalizedScrollLeft(el);
        dragRtlRef.current = isRtlElement(el);

        if (axis === "y") {
          visibilityRef.current.draggingY = true;
          setIsDraggingY(true);
        } else {
          visibilityRef.current.draggingX = true;
          setIsDraggingX(true);
        }

        clearHideTimer();
        setIsScrolling(true);
      },
      [clearHideTimer],
    );

    const handlePointerMove = (event: PointerEvent) => {
      const el = viewportRef.current;
      if (!el || !dragAxisRef.current) {
        return;
      }

      const axis = dragAxisRef.current;
      const rtl = dragRtlRef.current;

      if (axis === "y") {
        const delta = event.clientY - dragStartPointerRef.current;
        const scrollable = el.scrollHeight - el.clientHeight;
        const thumbScrollable = Math.max(
          verticalTrackLength - verticalThumbLength,
          1,
        );
        const target =
          dragStartScrollRef.current + (delta / thumbScrollable) * scrollable;

        // "instant" overrides the CSS smooth behavior: with smoothing on,
        // every write restarts an animation and the viewport perpetually
        // chases the pointer instead of tracking it 1:1.
        el.scrollTo({ top: clamp(target, 0, scrollable), behavior: "instant" });
        setElasticY(elasticResist(target, scrollable));
      } else {
        const delta = event.clientX - dragStartPointerRef.current;
        const scrollable = el.scrollWidth - el.clientWidth;
        const thumbScrollable = Math.max(
          horizontalTrackLength - horizontalThumbLength,
          1,
        );
        const target =
          dragStartScrollRef.current + (delta / thumbScrollable) * scrollable;

        const clamped = clamp(target, 0, scrollable);
        // scrollTo's left is in native scrollLeft terms (negative in
        // RTL), so flip the sign there; the elastic sign flips too.
        el.scrollTo({
          left: rtl ? -clamped : clamped,
          behavior: "instant",
        });
        const resisted = elasticResist(target, scrollable);
        setElasticX(rtl ? -resisted : resisted);
      }

      updateMetrics();
    };

    const stopDrag = useCallback(() => {
      dragAxisRef.current = null;
      visibilityRef.current.draggingX = false;
      visibilityRef.current.draggingY = false;
      setIsDraggingX(false);
      setIsDraggingY(false);
      // Spring back: transition (below) animates the offset to 0.
      setElasticX(0);
      setElasticY(0);
      scheduleHide();
    }, [scheduleHide]);

    const isDragging = isDraggingX || isDraggingY;
    useWindowEvent("pointermove", handlePointerMove, isDragging);
    useWindowEvent("pointerup", stopDrag, isDragging);
    useWindowEvent("pointercancel", stopDrag, isDragging);

    // Wheel elastic overscroll: the first wheel gesture that pushes past
    // an end plays the spring once; it stays latched while pinned at the
    // end and re-arms after scrolling away and back (see createElasticLatch).
    // Excess delta accumulates across the gesture's edge events (events
    // ≤120ms apart) so the spring's peak scales with fling strength, then
    // releases when the gesture pauses.
    const springTimerRef = useRef<number | null>(null);
    const springAccumRef = useRef<{
      axis: "x" | "y";
      edge: "start" | "end";
      overscroll: number;
      lastAt: number;
    } | null>(null);

    const fireWheelSpring = useCallback((axis: "x" | "y", peak: number) => {
      if (springTimerRef.current !== null) {
        window.clearTimeout(springTimerRef.current);
      }
      if (axis === "y") {
        setElasticY(peak);
      } else {
        setElasticX(peak);
      }
      springTimerRef.current = window.setTimeout(() => {
        springTimerRef.current = null;
        springAccumRef.current = null;
        if (axis === "y") {
          setElasticY(0);
        } else {
          setElasticX(0);
        }
      }, 60);
    }, []);

    const pushWheelOverscroll = useCallback(
      (axis: "x" | "y", edge: "start" | "end", excess: number, max: number) => {
        const now = performance.now();
        const accum = springAccumRef.current;
        const continuing =
          accum !== null &&
          accum.axis === axis &&
          accum.edge === edge &&
          now - accum.lastAt <= 120;

        // A fresh gesture must win its latch; a continuing one grows it.
        if (!continuing && !latchRefFor(axis).tryFire(edge)) {
          return;
        }

        const overscroll = (continuing ? accum.overscroll : 0) + excess;
        springAccumRef.current = { axis, edge, overscroll, lastAt: now };

        let peak = elasticResist(
          edge === "end" ? max + overscroll : -overscroll,
          max,
        );
        if (
          axis === "x" &&
          viewportRef.current &&
          isRtlElement(viewportRef.current)
        ) {
          peak = -peak;
        }
        fireWheelSpring(axis, peak);
      },
      [fireWheelSpring, latchRefFor],
    );

    const handleWheel = useCallback(
      (event: WheelEvent) => {
        const el = viewportRef.current;
        if (!el) {
          return;
        }

        const maxY = el.scrollHeight - el.clientHeight;
        const deltaY = event.deltaY;
        if (maxY > 0 && deltaY !== 0) {
          if (deltaY > 0 && el.scrollTop >= maxY - 1) {
            pushWheelOverscroll("y", "end", deltaY, maxY);
          } else if (deltaY < 0 && el.scrollTop <= 1) {
            pushWheelOverscroll("y", "start", -deltaY, maxY);
          }
        }

        const maxX = el.scrollWidth - el.clientWidth;
        const deltaX = event.deltaX;
        if (maxX > 0 && deltaX !== 0) {
          const rtl = isRtlElement(el);
          const signed = rtl ? -deltaX : deltaX;
          const pos = getNormalizedScrollLeft(el);
          if (signed > 0 && pos >= maxX - 1) {
            pushWheelOverscroll("x", "end", signed, maxX);
          } else if (signed < 0 && pos <= 1) {
            pushWheelOverscroll("x", "start", -signed, maxX);
          }
        }
      },
      [pushWheelOverscroll],
    );

    // Re-arm each edge once the position has left it.
    const { scrollTop: metricScrollTop, scrollLeft: metricScrollLeft } =
      metrics;
    useEffect(() => {
      const el = viewportRef.current;
      if (!el) {
        return;
      }
      const maxY = el.scrollHeight - el.clientHeight;
      const maxX = el.scrollWidth - el.clientWidth;
      if (maxY > 0) {
        if (metricScrollTop < maxY - 1) {
          latchYRef.current.rearm("end");
        }
        if (metricScrollTop > 1) {
          latchYRef.current.rearm("start");
        }
      }
      if (maxX > 0) {
        if (metricScrollLeft < maxX - 1) {
          latchXRef.current.rearm("end");
        }
        if (metricScrollLeft > 1) {
          latchXRef.current.rearm("start");
        }
      }
    }, [metricScrollLeft, metricScrollTop]);

    useEffect(() => {
      const el = viewportRef.current;
      if (!el) {
        return;
      }
      el.addEventListener("wheel", handleWheel, { passive: true });
      return () => {
        el.removeEventListener("wheel", handleWheel);
        if (springTimerRef.current !== null) {
          window.clearTimeout(springTimerRef.current);
          springTimerRef.current = null;
        }
      };
    }, [handleWheel]);

    return (
      <Root
        ref={rootRef}
        className={className}
        style={style}
        $maxHeight={maxHeight}
        $maxWidth={maxWidth}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        {...rootProps}
      >
        <Viewport
          ref={viewportRef}
          // A scrollable region with no focusable descendants must itself
          // be keyboard-focusable (axe scrollable-region-focusable);
          // only add the tab stop when it actually overflows.
          tabIndex={verticalOverflow || horizontalOverflow ? 0 : undefined}
          onScroll={handleScroll}
          $smoothScroll={smoothScroll}
          $maxHeight={maxHeight}
          $maxWidth={maxWidth}
          $overlayScrollbar={overlayScrollbar}
          $hasVerticalScrollbar={verticalOverflow}
          $hasHorizontalScrollbar={horizontalOverflow}
          $scrollbarSize={scrollbarSize}
          $elasticX={elasticX}
          $elasticY={elasticY}
          $elasticDragging={isDraggingX || isDraggingY}
        >
          {children}
        </Viewport>

        {verticalOverflow ? (
          <Track
            $axis="y"
            $visible={showScrollbar}
            $size={scrollbarSize}
            $overlayScrollbar={overlayScrollbar}
          >
            <Thumb
              role="presentation"
              $axis="y"
              $offset={verticalThumbOffset}
              $length={verticalThumbLength}
              $size={scrollbarSize}
              $dragging={isDraggingY}
              onPointerDown={(event) => {
                event.preventDefault();
                startDrag("y", event.clientX, event.clientY);
              }}
            />
          </Track>
        ) : null}

        {horizontalOverflow ? (
          <Track
            $axis="x"
            $visible={showScrollbar}
            $size={scrollbarSize}
            $overlayScrollbar={overlayScrollbar}
          >
            <Thumb
              role="presentation"
              $axis="x"
              $offset={horizontalThumbOffset}
              $length={horizontalThumbLength}
              $size={scrollbarSize}
              $dragging={isDraggingX}
              onPointerDown={(event) => {
                event.preventDefault();
                startDrag("x", event.clientX, event.clientY);
              }}
            />
          </Track>
        ) : null}
      </Root>
    );
  },
);

export const ScrollArea = memo(ScrollAreaImpl);

ScrollArea.displayName = "ScrollArea";
