import { useMenuFocus } from "components/menu-core/use-menu-focus";
import { Button } from "components/molecules/button";
import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Gap, Padding } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { useOnClickOutside } from "hooks/useOnClickOutside";
import { KeyboardEvent, ReactNode, useRef, useState } from "react";
import { styled } from "styled-components";

export type MenubarItem = {
  label?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  shortcut?: ReactNode;
  /** Renders a divider instead of an item. */
  separator?: boolean;
};

export type MenubarMenu = {
  value: string;
  label: ReactNode;
  items: MenubarItem[];
  disabled?: boolean;
};

export type MenubarProps = {
  menus: MenubarMenu[];
  "aria-label"?: string;
  className?: string;
};

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  background: ${Surface.Default.Default};
  width: fit-content;
`;

const MenuRoot = styled.div`
  position: relative;
  display: inline-flex;
`;

const TriggerButton = styled(Button).attrs({
  plain: true,
  subtle: true,
})`
  &[aria-expanded="true"] {
    background: ${Surface.Default.Pressed};
  }
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 200px;
  max-width: 280px;
  padding: ${Padding.xxs};
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  box-shadow: ${shadowMd};
  box-sizing: border-box;
`;

const ItemRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${Gap.s};
  width: 100%;
`;

const Shortcut = styled.span`
  margin-inline-start: auto;
  color: ${TextColors.Muted};
  font-size: 12px;
  white-space: nowrap;
`;

const Divider = styled.hr`
  border: 0;
  border-top: 1px solid ${Borders.Default.Muted};
  margin: 2px 0;
`;

const itemStyle = {
  width: "100%",
  justifyContent: "flex-start",
} as const;

function getItemKey(item: MenubarItem, index: number): string {
  if (item.separator) {
    return `separator-${index}`;
  }

  return typeof item.label === "string" ? item.label : `item-${index}`;
}

function MenubarMenuView({ menu }: { menu: MenubarMenu }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = () => setOpen(false);

  const { handleKeyDown } = useMenuFocus({
    containerRef: panelRef,
    anchorRef: triggerRef,
    onClose: close,
    enabled: open,
  });

  const clickOutsideRef = useOnClickOutside((event) => {
    const target = event.target as Node | null;

    if (
      panelRef.current?.contains(target) ||
      triggerRef.current?.contains(target)
    ) {
      return;
    }

    close();
  });

  const label =
    typeof menu.label === "string" ? menu.label : `Menu ${menu.value}`;

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (
      event.key === "ArrowDown" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      setOpen(true);
    }

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();

      const focusable = event.currentTarget
        .closest('[role="menubar"]')
        ?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])');

      if (!focusable || focusable.length === 0) {
        return;
      }

      const items = Array.from(focusable);
      const current = items.indexOf(event.currentTarget);
      const direction = event.key === "ArrowRight" ? 1 : -1;
      items[(current + direction + items.length) % items.length]?.focus();
    }
  };

  return (
    <MenuRoot ref={clickOutsideRef}>
      <TriggerButton
        ref={triggerRef}
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={menu.disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
      >
        {menu.label}
      </TriggerButton>

      {open ? (
        <AnchoredLayer
          open
          disablePortal={false}
          anchorRef={triggerRef}
          placement="bottom-start"
          offset={4}
          matchAnchorWidth={false}
        >
          <Panel
            ref={panelRef}
            role="menu"
            aria-label={label}
            onKeyDownCapture={handleKeyDown}
          >
            {menu.items.map((item, index) =>
              item.separator ? (
                <Divider key={getItemKey(item, index)} />
              ) : (
                <ItemRow key={getItemKey(item, index)}>
                  <Button
                    type="button"
                    plain
                    subtle
                    role="menuitem"
                    disabled={item.disabled}
                    style={itemStyle}
                    onClick={() => {
                      item.onClick?.();
                      close();
                    }}
                  >
                    {item.label}
                    {item.shortcut ? (
                      <Shortcut aria-hidden="true">{item.shortcut}</Shortcut>
                    ) : null}
                  </Button>
                </ItemRow>
              ),
            )}
          </Panel>
        </AnchoredLayer>
      ) : null}
    </MenuRoot>
  );
}

export const Menubar: FC<MenubarProps> = ({
  menus,
  "aria-label": ariaLabel = "Menu bar",
  className,
}) => {
  return (
    <Bar className={className} role="menubar" aria-label={ariaLabel}>
      {menus.map((menu) => (
        <MenubarMenuView key={menu.value} menu={menu} />
      ))}
    </Bar>
  );
};
