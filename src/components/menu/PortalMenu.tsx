import { AnchoredLayer } from "components/overlay/anchored-layer";
import { IOption } from "components/select";
import { Slide } from "components/transitions";
import { ZIndex } from "foundation/z-index";
import { DialogFocusContext } from "hooks/useDialogFocus";
import React, { useCallback, useContext } from "react";
import { styled } from "styled-components";

import { Placement } from "../../helpers/portal-position";
import { ROW_HEIGHT } from "./helper";
import { MenuListExpanded } from "./menu-list-expanded";

type MenuItem = IOption<unknown> & { onItemSelect?: () => void };

export type PortalMenuProps = {
  items: MenuItem[];
  open: boolean;

  anchorRef?: React.RefObject<HTMLElement | null>;

  placement?: Placement;
  offset?: number;
  viewportPadding?: number;
  width?: number;

  getOptionKey: (value: unknown) => string;

  invalid?: boolean;
  multi?: boolean;
  emptyText?: string;
  search?: string;
  label?: string;
  menuTitle?: string;
  multiLevel?: boolean;
  menuHeight?: number;

  onClose?: () => void;
  onSelect?: (item: MenuItem) => void;
};

const PortalFrame = styled.div<{ $width?: number }>`
  overflow: hidden;
  width: ${({ $width }) => ($width ? `${$width}px` : "auto")};
`;

export const PortalMenu = ({
  items,
  open,
  anchorRef,
  placement = "bottom-start",
  offset = 4,
  width,
  menuHeight,
  emptyText,
  multi,
  invalid,
  search,
  label,
  menuTitle,
  multiLevel,
  getOptionKey,
  viewportPadding = 4,
  onClose,
  onSelect,
}: PortalMenuProps) => {
  const dialogId = useContext(DialogFocusContext);

  const handleSelect = useCallback(
    (_: unknown, item: MenuItem) => {
      item?.onItemSelect?.();
      onSelect?.(item);
    },
    [onSelect],
  );

  return (
    <AnchoredLayer
      open={open}
      disablePortal={false}
      anchorRef={anchorRef}
      placement={placement}
      offset={offset}
      viewportPadding={viewportPadding}
      matchAnchorWidth={false}
      zIndex={dialogId ? ZIndex.dialogPopover : ZIndex.menu}
    >
      <Slide in={open} mountOnEnter unmountOnExit>
        <PortalFrame $width={width}>
          <MenuListExpanded
            options={items}
            value={[]}
            emptyText={emptyText ?? ""}
            multi={multi ?? true}
            rowHeight={ROW_HEIGHT}
            menuHeight={menuHeight}
            anchorRef={anchorRef}
            onClose={onClose}
            invalid={invalid ?? false}
            open={open}
            search={search ?? ""}
            label={label ?? ""}
            menuTitle={menuTitle ?? ""}
            multiLevel={multiLevel ?? true}
            getOptionKey={getOptionKey}
            onSelect={handleSelect}
            width={width}
          />
        </PortalFrame>
      </Slide>
    </AnchoredLayer>
  );
};
