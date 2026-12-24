import { Borders, Focus, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { FC } from "helpers/generic-types";
import { clamp } from "helpers/numbers";
import { useWindowEvent } from "hooks/useWindowEvent";
import {
  HTMLAttributes,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

export type ResizablePanesProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onChange"
> & {
  first: ReactNode;
  second: ReactNode;
  direction?: "horizontal" | "vertical";
  /** Percentage (0-100) taken by the first pane. */
  size?: number;
  defaultSize?: number;
  onSizeChange?: (size: number) => void;
  minSize?: number;
  maxSize?: number;
  /** Persists the size in localStorage. */
  storageKey?: string;
  handleLabel?: string;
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

export const ResizablePanes: FC<ResizablePanesProps> = ({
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
  const [internalSize, setInternalSize] = useState(() =>
    clamp(readStoredSize(storageKey) ?? defaultSize, minSize, maxSize),
  );

  const isControlled = size !== undefined;
  const currentSize = clamp(
    isControlled ? size : internalSize,
    minSize,
    maxSize,
  );

  const commit = (next: number) => {
    const clamped = clamp(next, minSize, maxSize);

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
  };

  const isRtl = () =>
    containerRef.current !== null &&
    window.getComputedStyle(containerRef.current).direction === "rtl";

  const handleDragMove = (event: globalThis.PointerEvent) => {
    const drag = dragRef.current;

    if (!drag) {
      return;
    }

    const { rect, rtl } = drag;
    const percent =
      direction === "horizontal"
        ? ((rtl ? rect.right - event.clientX : event.clientX - rect.left) /
            rect.width) *
          100
        : ((event.clientY - rect.top) / rect.height) * 100;

    commit(percent);
  };

  const stopDrag = () => {
    dragRef.current = null;
    setDragging(false);
  };

  useWindowEvent("pointermove", handleDragMove, dragging);
  useWindowEvent("pointerup", stopDrag, dragging);
  useWindowEvent("pointercancel", stopDrag, dragging);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || !containerRef.current) {
      return;
    }

    event.preventDefault();

    dragRef.current = {
      rect: containerRef.current.getBoundingClientRect(),
      rtl: isRtl(),
    };
    setDragging(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }

    const step = event.shiftKey ? 10 : 2;
    const rtl = isRtl();

    if (event.key === "Home") {
      event.preventDefault();
      commit(minSize);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      commit(maxSize);
      return;
    }

    let delta = 0;

    if (direction === "horizontal") {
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
      commit(currentSize + delta);
    }
  };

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
        aria-valuemin={minSize}
        aria-valuemax={maxSize}
        aria-disabled={disabled || undefined}
        $direction={direction}
        $dragging={dragging}
        $disabled={disabled}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        onDoubleClick={() => {
          if (!disabled) {
            commit(defaultSize);
          }
        }}
      >
        <HandleLine $direction={direction} $dragging={dragging} />
      </Handle>

      <SecondPane>{second}</SecondPane>
    </Root>
  );
};
