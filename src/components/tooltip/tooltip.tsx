import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Caption } from "components/typography";
import { Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { If } from "helpers/nothing";
import { Placement } from "helpers/portal-position";
import { isDefined } from "helpers/safe-navigation";
import { useControllableState } from "hooks/useControllableState";
import {
  cloneElement,
  CSSProperties,
  FocusEvent,
  Fragment,
  HTMLAttributes,
  isValidElement,
  MouseEvent,
  ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { css, keyframes, RuleSet, styled } from "styled-components";

type Position =
  | "top"
  | "top-left"
  | "top-right"
  | "bottom"
  | "bottom-left"
  | "bottom-right"
  | "left"
  | "right";

const GAP = 5;
const ARROW_OFFSET = 12;

export const TooltipWrapper = styled.span<{ $focusable?: boolean }>`
  position: relative;
  display: inline-flex;

  ${({ $focusable }) =>
    $focusable &&
    css`
      min-height: 32px;
      align-items: center;
    `}
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const TOOLTIP_PLACEMENT_MAP: Record<Position, Placement> = {
  top: "top",
  "top-left": "top-start",
  "top-right": "top-end",
  bottom: "bottom",
  "bottom-left": "bottom-start",
  "bottom-right": "bottom-end",
  left: "left",
  right: "right",
};

const ARROW_POSITION_MAP: Record<Position, RuleSet<object>> = {
  top: css`
    &::after {
      left: 50%;
      top: 100%;
      transform: translateX(-50%);
      border-color: ${Surface.Default.Inverse} transparent transparent
        transparent;
    }
  `,
  "top-left": css`
    &::after {
      left: ${ARROW_OFFSET}px;
      top: 100%;
      border-color: ${Surface.Default.Inverse} transparent transparent
        transparent;
    }
  `,
  "top-right": css`
    &::after {
      right: ${ARROW_OFFSET}px;
      top: 100%;
      border-color: ${Surface.Default.Inverse} transparent transparent
        transparent;
    }
  `,
  bottom: css`
    &::after {
      left: 50%;
      bottom: 100%;
      transform: translateX(-50%);
      border-color: transparent transparent ${Surface.Default.Inverse}
        transparent;
    }
  `,
  "bottom-left": css`
    &::after {
      left: ${ARROW_OFFSET}px;
      bottom: 100%;
      border-color: transparent transparent ${Surface.Default.Inverse}
        transparent;
    }
  `,
  "bottom-right": css`
    &::after {
      right: ${ARROW_OFFSET}px;
      bottom: 100%;
      border-color: transparent transparent ${Surface.Default.Inverse}
        transparent;
    }
  `,
  left: css`
    &::after {
      left: 100%;
      top: 50%;
      transform: translateY(-50%);
      border-color: transparent transparent transparent
        ${Surface.Default.Inverse};
    }
  `,
  right: css`
    &::after {
      right: 100%;
      top: 50%;
      transform: translateY(-50%);
      border-color: transparent ${Surface.Default.Inverse} transparent
        transparent;
    }
  `,
};

export const TooltipContainer = styled.div<{
  $width?: number;
}>`
  pointer-events: none;
  width: ${({ $width }) => (isDefined($width) ? `${$width}px` : "max-content")};
  max-width: min(320px, calc(100vw - 16px));
`;

export const TooltipBox = styled(Caption)<{ $position: Position }>`
  position: relative;
  display: block;
  background-color: ${Surface.Default.Inverse};
  color: ${TextColors.OnInverse};
  text-align: center;
  border-radius: ${Radii.md};
  padding: ${Padding.xxs} ${Padding.xs};
  white-space: normal;
  animation: ${fadeIn} 0.1s linear;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  &::after {
    content: "";
    position: absolute;
    width: 0;
    height: 0;
    border-width: 5px;
    border-style: solid;
  }

  ${({ $position }) => ARROW_POSITION_MAP[$position]}
`;

export type TooltipProps = {
  position?: Position;
  content: ReactNode;
  children: ReactNode;
  width?: number;
  className?: string;
  style?: CSSProperties;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Delay before a hover tooltip opens. Focus opens immediately. */
  openDelay?: number;
  /** Delay before the tooltip closes. */
  closeDelay?: number;
};

export const Tooltip: FC<TooltipProps> = ({
  position = "top",
  content,
  width,
  children,
  style,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay = 100,
  closeDelay = 0,
}) => {
  const id = `tooltip-${useId()}`;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [isOpen, setOpen] = useControllableState<boolean, false>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const clearTimers = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }

      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const show = (delay = openDelay) => {
    clearTimers();

    if (delay <= 0) {
      setOpen(true);
      return;
    }

    openTimerRef.current = window.setTimeout(() => setOpen(true), delay);
  };

  const hide = (delay = closeDelay) => {
    clearTimers();

    if (delay <= 0) {
      setOpen(false);
      return;
    }

    closeTimerRef.current = window.setTimeout(() => setOpen(false), delay);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("keydown", dismiss, true);
    return () => document.removeEventListener("keydown", dismiss, true);
  }, [isOpen, setOpen]);

  const hasElementTrigger =
    isValidElement<HTMLAttributes<HTMLElement>>(children) &&
    children.type !== Fragment;
  const trigger = hasElementTrigger
    ? cloneElement(children, {
        "aria-describedby":
          [children.props["aria-describedby"], isOpen ? id : undefined]
            .filter(Boolean)
            .join(" ") || undefined,
      })
    : children;

  const handleBlur = (event: FocusEvent<HTMLSpanElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      hide();
    }
  };

  const handleMouseLeave = (event: MouseEvent<HTMLSpanElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      hide();
    }
  };

  return (
    <TooltipWrapper
      ref={anchorRef}
      $focusable={!hasElementTrigger}
      aria-describedby={!hasElementTrigger && isOpen ? id : undefined}
      tabIndex={hasElementTrigger ? undefined : 0}
      onMouseEnter={(event) => {
        if (!event.defaultPrevented) {
          show();
        }
      }}
      onMouseLeave={handleMouseLeave}
      onFocus={(event) => {
        if (!event.defaultPrevented) {
          // Keyboard users get the hint immediately.
          show(0);
        }
      }}
      onBlur={handleBlur}
    >
      {trigger}

      <If is={isOpen}>
        <AnchoredLayer
          open
          disablePortal={false}
          anchorRef={anchorRef}
          placement={TOOLTIP_PLACEMENT_MAP[position]}
          offset={GAP}
          matchAnchorWidth={false}
        >
          <TooltipContainer $width={width}>
            <TooltipBox
              id={id}
              role="tooltip"
              style={style}
              className={className}
              $position={position}
            >
              {content}
            </TooltipBox>
          </TooltipContainer>
        </AnchoredLayer>
      </If>
    </TooltipWrapper>
  );
};
