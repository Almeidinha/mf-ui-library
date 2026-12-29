import { If } from "@helpers";
import { IOption } from "components/select";
import { defaultGetOptionKey } from "components/select/utils";
import React, { memo, useRef } from "react";
import { styled } from "styled-components";

import { Placement } from "../../helpers/portal-position";
import { PortalMenu } from "./PortalMenu";

type MenuItem = {
  onItemSelect?: () => void;
} & IOption<unknown>;

export interface IMenuProps {
  items: MenuItem[];
  open: boolean;
  placement?: Placement;
  getOptionKey?: (value: unknown) => string;
  anchorRef?: React.RefObject<HTMLElement | null>;
  onClose?: () => void;
  onSelect?: (item: MenuItem) => void;
  width?: number;
}

/** @deprecated Renamed to `IMenuProps`; kept for backwards compatibility. */
export type IMenuPros = IMenuProps;

const AnchorRef = styled.span`
  display: inline-block;
  width: 0;
  height: 0;
`;

const MenuImpl = ({
  getOptionKey = defaultGetOptionKey,
  anchorRef,
  items,
  open,
  placement,
  onClose,
  onSelect,
  width,
}: IMenuProps) => {
  const internalAnchorRef = useRef<HTMLSpanElement | null>(null);

  const resolvedAnchorRef =
    anchorRef ?? (internalAnchorRef as React.RefObject<HTMLElement | null>);

  return (
    <>
      <If is={!anchorRef}>
        <AnchorRef ref={internalAnchorRef} />
      </If>
      <PortalMenu
        items={items}
        open={open}
        width={width}
        getOptionKey={getOptionKey}
        anchorRef={resolvedAnchorRef}
        placement={placement}
        onClose={onClose}
        onSelect={onSelect}
      />
    </>
  );
};

export const Menu = memo(MenuImpl);

Menu.displayName = "Menu";
