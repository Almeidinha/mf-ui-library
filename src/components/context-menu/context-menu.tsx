import { Divider } from "components/divider";
import { useMenuFocus } from "components/menu-core/use-menu-focus";
import { Button } from "components/molecules/button";
import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Padding } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { Placement } from "helpers/portal-position";
import { useOnClickOutside } from "hooks/useOnClickOutside";
import {
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

export type ContextMenuItem = {
  label?: ReactNode;
  onClick?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
  /** Renders a divider instead of an item. */
  separator?: boolean;
};

export type ContextMenuProps = {
  children?: ReactNode;
  items: ContextMenuItem[];
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  menuLabel?: string;
  disablePortal?: boolean;
  className?: string;
};

type Position = { x: number; y: number };

const TriggerWrapper = styled.div`
  display: contents;
`;

const VirtualAnchor = styled.span`
  position: fixed;
  width: 0;
  height: 0;
`;

const MenuPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 180px;
  max-width: 280px;
  padding: ${Padding.xxs};
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  box-shadow: ${shadowMd};
  box-sizing: border-box;
`;

const menuItemStyle = {
  width: "100%",
  justifyContent: "flex-start",
} as const;

function getItemKey(item: ContextMenuItem, index: number): string {
  if (item.separator) {
    return `separator-${index}`;
  }

  return typeof item.label === "string" ? item.label : `item-${index}`;
}

export const ContextMenu: FC<ContextMenuProps> = ({
  children,
  items,
  disabled = false,
  onOpenChange,
  placement = "bottom-start",
  menuLabel = "Context menu",
  disablePortal = false,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const close = (restoreFocus = true) => {
    setOpen(false);
    onOpenChange?.(false);

    if (restoreFocus) {
      previousFocusRef.current?.focus?.();
    }
  };

  const openAt = (next: Position) => {
    if (disabled) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setPosition(next);
    setOpen(true);
    onOpenChange?.(true);
  };

  const clickOutsideRef = useOnClickOutside((event) => {
    const target = event.target as Node | null;

    if (panelRef.current?.contains(target)) {
      return;
    }

    close(false);
  });

  const { handleKeyDown: menuKeyDown } = useMenuFocus({
    containerRef: panelRef,
    onClose: () => close(),
    enabled: open,
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    const dismissOnScroll = () => close(false);

    window.addEventListener("scroll", dismissOnScroll, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", dismissOnScroll);

    return () => {
      window.removeEventListener("scroll", dismissOnScroll, true);
      window.removeEventListener("resize", dismissOnScroll);
    };
  });

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }

    event.preventDefault();
    openAt({ x: event.clientX, y: event.clientY });
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const isMenuKey =
      event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

    if (!isMenuKey || disabled) {
      return;
    }

    event.preventDefault();

    const target = event.target as HTMLElement;
    const rect = target.getBoundingClientRect();

    openAt({ x: rect.left + 8, y: rect.bottom });
  };

  return (
    <TriggerWrapper
      ref={clickOutsideRef}
      className={className}
      onContextMenu={handleContextMenu}
      onKeyDown={handleTriggerKeyDown}
    >
      {children}

      {open ? (
        <>
          <VirtualAnchor
            ref={anchorRef}
            style={{ left: position.x, top: position.y }}
          />
          <AnchoredLayer
            open
            disablePortal={disablePortal}
            anchorRef={anchorRef}
            placement={placement}
            offset={0}
            matchAnchorWidth={false}
          >
            <MenuPanel
              ref={panelRef}
              role="menu"
              aria-label={menuLabel}
              onKeyDownCapture={menuKeyDown}
            >
              {items.map((item, index) =>
                item.separator ? (
                  <Divider key={getItemKey(item, index)} />
                ) : (
                  <Button
                    key={getItemKey(item, index)}
                    type="button"
                    plain
                    subtle
                    role="menuitem"
                    disabled={item.disabled}
                    style={menuItemStyle}
                    onClick={() => {
                      item.onClick?.();
                      close();
                    }}
                  >
                    {item.icon ? (
                      <span aria-hidden="true">{item.icon}</span>
                    ) : null}
                    {item.destructive ? (
                      <span style={{ color: TextColors.Critical }}>
                        {item.label}
                      </span>
                    ) : (
                      item.label
                    )}
                  </Button>
                ),
              )}
            </MenuPanel>
          </AnchoredLayer>
        </>
      ) : null}
    </TriggerWrapper>
  );
};
