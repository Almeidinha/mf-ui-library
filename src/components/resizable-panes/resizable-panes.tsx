import { Borders, Focus, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { FC } from "helpers/generic-types";
import { clamp } from "helpers/numbers";
import { useWindowEvent } from "hooks/useWindowEvent";
import {
  HTMLAttributes,
  KeyboardEvent,
  memo,
  PointerEvent,
  ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

export type ResizablePanesProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onChange"
> & {
  /** Content in the first pane (left in horizontal LTR, top in vertical). */
  first: ReactNode;
  /**
   * Content in the second pane. Always receives the remaining space
   * (100% minus the first pane's size), so its limits are derived from
   * the first pane's: minimum = 100 − maxSize, maximum = 100 − minSize.
   * There are no separate second-pane size props.
   */
  second: ReactNode;
  /** Layout direction. `horizontal` = side by side, `vertical` = stacked. */
  direction?: "horizontal" | "vertical";
  /**
   * Controlled percentage (0–100) taken by the first pane. When set, you
   * must update it from `onSizeChange`. Omit for uncontrolled sizing.
   */
  size?: number;
  /**
   * Initial first-pane percentage when uncontrolled (default 30). Also the
   * double-click reset value. Clamped between minSize and maxSize.
   */
  defaultSize?: number;
  /** Called with the new first-pane percentage on drag, keyboard, or reset. */
  onSizeChange?: (size: number) => void;
  /**
   * Minimum percentage taken by the first pane (default 10). Also caps the
   * second pane at 100 − minSize.
   */
  minSize?: number;
  /**
   * Maximum percentage taken by the first pane (default 90). Also floors
   * the second pane at 100 − maxSize.
   */
  maxSize?: number;
  /**
   * Persists the first-pane percentage in localStorage under this key,
   * restoring it (clamped to the current bounds) on mount.
   */
  storageKey?: string;
  /** Accessible name for the separator handle. */
  handleLabel?: string;
  /** Disables dragging, keyboard resizing, and double-click reset. */
  disabled?: boolean;
};

const Root = styled.div<{ $direction: "horizontal" | "vertical" }>`
  display: flex;
  flex-direction: ${({ $direction }) =>
    $direction === "horizontal" ? "row" : "column"};
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
`;

const FirstPane = styled.div<{ $size: number }>`
  flex: 0 0 ${({ $size }) => $size}%;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  box-sizing: border-box;
`;

const SecondPane = styled.div`
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
`;

const Handle = styled.div<{
  $direction: "horizontal" | "vertical";
  $dragging: boolean;
  $disabled: boolean;
}>`
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  background: ${Surface.Default.Default};
  cursor: ${({ $direction, $disabled }) =>
    $disabled
      ? "default"
      : $direction === "horizontal"
        ? "col-resize"
        : "row-resize"};
  width: ${({ $direction }) => ($direction === "horizontal" ? "8px" : "100%")};
  height: ${({ $direction }) => ($direction === "horizontal" ? "100%" : "8px")};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};
  position: relative;

  /* Larger touch target without widening the layout. */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    ${({ $direction }) =>
      $direction === "horizontal"
        ? "inset-inline: -8px;"
        : "inset-block: -8px;"}
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: -2px;
  }
`;

const HandleLine = styled.span<{
  $direction: "horizontal" | "vertical";
  $dragging: boolean;
}>`
  display: block;
  border-radius: ${Radii.pill};
  background: ${({ $dragging }) =>
    $dragging ? Borders.Default.Active : Borders.Default.Default};
  width: ${({ $direction }) => ($direction === "horizontal" ? "2px" : "24px")};
  height: ${({ $direction }) => ($direction === "horizontal" ? "24px" : "2px")};
`;

function readStoredSize(storageKey?: string): number | undefined {
  if (!storageKey || typeof window === "undefined") {
    return undefined;
  }

  const raw = window.localStorage.getItem(storageKey);
  const parsed = raw === null ? undefined : Number(raw);

  return parsed !== undefined && Number.isFinite(parsed) ? parsed : undefined;
}

const ResizablePanesImpl: FC<ResizablePanesProps> = ({
  first,
  second,
  direction = "horizontal",
  size,
  defaultSize = 30,
  onSizeChange,
  minSize = 10,
  maxSize = 90,
  storageKey,
  handleLabel = "Resize panes",
  disabled = false,
  style,
  ...htmlProps
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ rect: DOMRect; rtl: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);

  // Normalize the bounds once: non-finite values fall back to defaults,
  // bounds are integers, sorted, and the range is never collapsed.
  const [boundsMin, boundsMax] = useMemo<readonly [number, number]>(() => {
    const a = Number.isFinite(minSize) ? minSize : 10;
    const b = Number.isFinite(maxSize) ? maxSize : 90;
    const lo = Math.trunc(Math.min(a, b));
    const hi = Math.trunc(Math.max(a, b));
    return hi > lo ? [lo, hi] : [lo, lo + 1];
  }, [minSize, maxSize]);

  const normalizedDefault = useMemo(() => {
    const raw = Number.isFinite(defaultSize) ? defaultSize : 30;
    return clamp(raw, boundsMin, boundsMax);
  }, [defaultSize, boundsMin, boundsMax]);

  const [internalSize, setInternalSize] = useState(() =>
    clamp(
      readStoredSize(storageKey) ?? normalizedDefault,
      boundsMin,
      boundsMax,
    ),
  );

  const isControlled = size !== undefined;
  const currentSize = clamp(
    isControlled ? size : internalSize,
    boundsMin,
    boundsMax,
  );

  const commit = useCallback(
    (next: number) => {
      const clamped = clamp(next, boundsMin, boundsMax);

      if (!isControlled) {
        setInternalSize(clamped);
      }

      if (storageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, String(clamped));
        } catch {
          // Storage can be blocked; the size still works in memory.
        }
      }

      onSizeChange?.(clamped);
    },
    [boundsMax, boundsMin, isControlled, onSizeChange, storageKey],
  );

  // Stable drag/keyboard handlers read the latest commit/direction from
  // a ref updated every commit (layout effect), so window listeners
  // never resubscribe mid-drag.
  const latestRef = useRef({ commit, direction });
  useLayoutEffect(() => {
    latestRef.current = { commit, direction };
  });

  const isRtl = useCallback(
    () =>
      containerRef.current !== null &&
      window.getComputedStyle(containerRef.current).direction === "rtl",
    [],
  );

  const handleDragMove = useCallback((event: globalThis.PointerEvent) => {
    const drag = dragRef.current;

    if (!drag) {
      return;
    }

    const { rect, rtl } = drag;
    const { commit: commitLatest, direction: currentDirection } =
      latestRef.current;
    const percent =
      currentDirection === "horizontal"
        ? ((rtl ? rect.right - event.clientX : event.clientX - rect.left) /
            rect.width) *
          100
        : ((event.clientY - rect.top) / rect.height) * 100;

    commitLatest(percent);
  }, []);

  const stopDrag = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
  }, []);

  useWindowEvent("pointermove", handleDragMove, dragging);
  useWindowEvent("pointerup", stopDrag, dragging);
  useWindowEvent("pointercancel", stopDrag, dragging);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || !containerRef.current) {
        return;
      }

      event.preventDefault();

      dragRef.current = {
        rect: containerRef.current.getBoundingClientRect(),
        rtl: isRtl(),
      };
      setDragging(true);
    },
    [disabled, isRtl],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) {
        return;
      }

      const { commit: commitLatest, direction: currentDirection } =
        latestRef.current;
      const step = event.shiftKey ? 10 : 2;
      const rtl = isRtl();

      if (event.key === "Home") {
        event.preventDefault();
        commitLatest(boundsMin);
        return;
      }

      if (event.key === "End") {
        event.preventDefault();
        commitLatest(boundsMax);
        return;
      }

      let delta = 0;

      if (currentDirection === "horizontal") {
        if (event.key === "ArrowRight") {
          delta = rtl ? -step : step;
        }

        if (event.key === "ArrowLeft") {
          delta = rtl ? step : -step;
        }
      } else {
        if (event.key === "ArrowDown") {
          delta = step;
        }

        if (event.key === "ArrowUp") {
          delta = -step;
        }
      }

      if (delta !== 0) {
        event.preventDefault();
        commitLatest(currentSize + delta);
      }
    },
    [boundsMax, boundsMin, currentSize, disabled, isRtl],
  );

  return (
    <Root
      {...htmlProps}
      ref={containerRef}
      style={style}
      $direction={direction}
    >
      <FirstPane $size={currentSize}>{first}</FirstPane>

      <Handle
        role="separator"
        tabIndex={disabled ? -1 : 0}
        aria-orientation={
          direction === "horizontal" ? "vertical" : "horizontal"
        }
        aria-label={handleLabel}
        aria-valuenow={Math.round(currentSize)}
        aria-valuemin={boundsMin}
        aria-valuemax={boundsMax}
        aria-valuetext={`${Math.round(currentSize)}%`}
        aria-disabled={disabled || undefined}
        $direction={direction}
        $dragging={dragging}
        $disabled={disabled}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        onDoubleClick={() => {
          if (!disabled) {
            commit(normalizedDefault);
          }
        }}
      >
        <HandleLine $direction={direction} $dragging={dragging} />
      </Handle>

      <SecondPane>{second}</SecondPane>
    </Root>
  );
};

export const ResizablePanes = memo(ResizablePanesImpl);

ResizablePanes.displayName = "ResizablePanes";
