import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Borders, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Padding } from "foundation/spacing";
import { PropsWithChildren } from "helpers/generic-types";
import { Placement } from "helpers/portal-position";
import { useControllableState } from "hooks/useControllableState";
import {
  cloneElement,
  forwardRef,
  HTMLAttributes,
  isValidElement,
  MouseEvent,
  ReactElement,
  ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { styled } from "styled-components";

const TriggerWrapper = styled.span`
  display: inline-flex;
`;

const PopoverPanel = styled.div`
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  box-shadow: ${shadowMd};
  padding: ${Padding.m};
  box-sizing: border-box;
  max-width: calc(100vw - 16px);
`;

export type PopoverProps = PropsWithChildren<{
  /** Element that toggles the popover. Must accept onClick/aria props. */
  trigger: ReactElement<HTMLAttributes<HTMLElement>>;
  /** Content rendered inside the floating panel. */
  content: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  offset?: number;
  matchAnchorWidth?: boolean;
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  disabled?: boolean;
  portalContainer?: HTMLElement;
  className?: string;
  panelClassName?: string;
  "aria-label"?: string;
}>;

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(
  function Popover(
    {
      trigger,
      content,
      open,
      defaultOpen = false,
      onOpenChange,
      placement = "bottom-start",
      offset = 4,
      matchAnchorWidth = false,
      closeOnOutsideClick = true,
      closeOnEscape = true,
      disabled = false,
      portalContainer,
      className,
      panelClassName,
      "aria-label": ariaLabel,
    },
    forwardedRef,
  ) {
    const anchorRef = useRef<HTMLSpanElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const panelId = `popover-${useId()}`;

    const [isOpen, setOpen] = useControllableState<boolean, false>({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });

    const toggle = () => {
      if (!disabled) {
        setOpen(!isOpen);
      }
    };

    useEffect(() => {
      if (!isOpen || !closeOnOutsideClick) {
        return;
      }

      const handlePointerDown = (event: globalThis.MouseEvent | TouchEvent) => {
        const target = event.target as Node | null;

        if (
          anchorRef.current?.contains(target) ||
          panelRef.current?.contains(target)
        ) {
          return;
        }

        setOpen(false);
      };

      document.addEventListener("mousedown", handlePointerDown, true);
      document.addEventListener("touchstart", handlePointerDown, true);

      return () => {
        document.removeEventListener("mousedown", handlePointerDown, true);
        document.removeEventListener("touchstart", handlePointerDown, true);
      };
    }, [isOpen, closeOnOutsideClick, setOpen]);

    useEffect(() => {
      if (!isOpen || !closeOnEscape) {
        return;
      }

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape") {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        setOpen(false);

        const focusable = anchorRef.current?.querySelector<HTMLElement>(
          "button, a[href], input, select, textarea, [tabindex]",
        );
        focusable?.focus();
      };

      document.addEventListener("keydown", handleKeyDown, true);

      return () => document.removeEventListener("keydown", handleKeyDown, true);
    }, [isOpen, closeOnEscape, setOpen]);

    const triggerProps: HTMLAttributes<HTMLElement> = {
      "aria-expanded": isOpen,
      "aria-controls": isOpen ? panelId : undefined,
      "aria-haspopup": "dialog",
    };

    const clonedTrigger = isValidElement(trigger)
      ? cloneElement(trigger, {
          ...triggerProps,
          onClick: (event: MouseEvent<HTMLElement>) => {
            trigger.props.onClick?.(event);
            if (!event.defaultPrevented) {
              toggle();
            }
          },
        })
      : trigger;

    const setPanelRef = (node: HTMLDivElement | null) => {
      panelRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    return (
      <TriggerWrapper ref={anchorRef} className={className}>
        {clonedTrigger}

        {isOpen ? (
          <AnchoredLayer
            open
            disablePortal={false}
            portalContainer={portalContainer}
            anchorRef={anchorRef}
            placement={placement}
            offset={offset}
            matchAnchorWidth={matchAnchorWidth}
          >
            <PopoverPanel
              ref={setPanelRef}
              id={panelId}
              className={panelClassName}
              role="dialog"
              aria-label={ariaLabel}
            >
              {content}
            </PopoverPanel>
          </AnchoredLayer>
        ) : null}
      </TriggerWrapper>
    );
  },
);

Popover.displayName = "Popover";
