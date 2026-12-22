import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Borders, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Padding } from "foundation/spacing";
import { If } from "helpers/nothing";
import { Placement } from "helpers/portal-position";
import { useControllableState } from "hooks/useControllableState";
import {
  cloneElement,
  FocusEvent,
  HTMLAttributes,
  isValidElement,
  ReactElement,
  ReactNode,
  useEffect,
  useRef,
} from "react";
import { styled } from "styled-components";

export type HoverCardProps = {
  content: ReactNode;
  children: ReactNode;
  placement?: Placement;
  /** Delay before the card opens on hover. Focus opens immediately. */
  openDelay?: number;
  /** Delay before closing, so the pointer can move into the card. */
  closeDelay?: number;
  width?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
  panelClassName?: string;
  "aria-label"?: string;
};

const TriggerWrapper = styled.span`
  display: inline-flex;
`;

const Panel = styled.div<{ $width?: number }>`
  box-sizing: border-box;
  width: ${({ $width }) => ($width ? `${$width}px` : "max-content")};
  max-width: min(360px, calc(100vw - 16px));
  padding: ${Padding.m};
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  box-shadow: ${shadowMd};
`;

export function HoverCard({
  content,
  children,
  placement = "bottom-start",
  openDelay = 200,
  closeDelay = 150,
  width,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  className,
  panelClassName,
  "aria-label": ariaLabel = "More details",
}: HoverCardProps): ReactElement {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [isOpen, setOpen] = useControllableState<boolean, false>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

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

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };

    document.addEventListener("keydown", dismiss);

    return () => document.removeEventListener("keydown", dismiss);
  }, [isOpen, setOpen]);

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

  const show = (delay = openDelay) => {
    if (disabled) {
      return;
    }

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

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget as Node | null;

    if (
      !anchorRef.current?.contains(nextTarget) &&
      !panelRef.current?.contains(nextTarget)
    ) {
      hide(0);
    }
  };

  const trigger = isValidElement<HTMLAttributes<HTMLElement>>(children)
    ? cloneElement(children, {
        "aria-haspopup": "dialog",
        "aria-expanded": isOpen,
      })
    : children;

  return (
    <TriggerWrapper
      ref={anchorRef}
      className={className}
      onMouseEnter={() => show()}
      onMouseLeave={() => hide()}
      onFocus={() => show(0)}
      onBlur={handleBlur}
    >
      {trigger}

      <If is={isOpen}>
        <AnchoredLayer
          open
          disablePortal={false}
          anchorRef={anchorRef}
          placement={placement}
          offset={8}
          matchAnchorWidth={false}
        >
          <Panel
            ref={panelRef}
            role="dialog"
            aria-label={ariaLabel}
            className={panelClassName}
            $width={width}
            onMouseEnter={() => show(0)}
            onMouseLeave={() => hide()}
          >
            {content}
          </Panel>
        </AnchoredLayer>
      </If>
    </TriggerWrapper>
  );
}
