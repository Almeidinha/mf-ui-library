import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { SimpleMenu } from "components/molecules";
import { Button } from "components/molecules/button";
import { DataTableCellOverflow } from "components/table-core/types";
import { Borders, Focus, Surface } from "foundation/colors";
import { Motion } from "foundation/motion";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { css, styled } from "styled-components";

import { cellStyles } from "./dataGrid.shared";
import type { GridCellStyleProps } from "./types";

export const GridFrame = styled.div<{
  $borderTop?: boolean;
  $borderBottom?: boolean;
  $minHeight?: string;
  $maxHeight?: string;
}>`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-width: 0;
  min-height: ${({ $minHeight }) => $minHeight};
  max-height: ${({ $maxHeight }) => $maxHeight};
  border-top: ${({ $borderTop }) =>
    $borderTop ? `1px solid ${Borders.Default.Default}` : "none"};
  border-bottom: ${({ $borderBottom }) =>
    $borderBottom ? `1px solid ${Borders.Default.Default}` : "none"};
  overflow: hidden;
`;

export const GridHeaderScroll = styled.div`
  width: 100%;
  min-width: 0;
  /* Scroll viewports must not inflate their ancestors' intrinsic width. */
  contain: inline-size;
  /* The body owns scrolling; the header follows it programmatically. */
  overflow: hidden;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const GridBodyScroll = styled.div`
  width: 100%;
  min-width: 0;
  contain: inline-size;
  min-height: 0;
  overflow: auto;
`;

export const GridFooterScroll = styled.div`
  width: 100%;
  min-width: 0;
  overflow: hidden;
  contain: inline-size;
`;

export const GridFooter = styled.div<{ $templateColumns: string }>`
  display: grid;
  grid-template-columns: ${({ $templateColumns }) => $templateColumns};
  background: ${Surface.Default.Muted};
  border-top: 1px solid ${Borders.Default.Default};
`;

export const GridFooterCell = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
  box-sizing: border-box;
  padding: var(--data-table-cell-padding, 16px);
  font-variant-numeric: tabular-nums;
`;

export const GridContainer = styled(Flex)`
  position: relative;
  flex-direction: column;
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  overflow: hidden;
  ${shadowMd};
  background: ${Surface.Default.Default};
`;

export const GridSibling = styled(Flex)`
  justify-content: space-between;
  align-items: center;
  padding: var(--data-table-shell-padding, ${Padding.m});
`;

export const GridSurface = styled.div<{
  $width?: string;
  $minWidth?: string;
}>`
  position: relative;
  width: ${({ $width }) => $width ?? "100%"};
  min-width: ${({ $minWidth }) => $minWidth ?? "100%"};
`;

export const GridHeader = styled.div<{
  $templateColumns: string;
  $rowCount: number;
}>`
  display: grid;
  grid-template-columns: ${({ $templateColumns }) => $templateColumns};
  grid-template-rows: repeat(
    ${({ $rowCount }) => $rowCount},
    minmax(calc(48px * var(--mfui-density-scale, 1)), auto)
  );
  z-index: 4;
  background: ${Surface.Default.Muted};
`;

export const GridBody = styled.div<{
  $templateColumns: string;
  $rowCount: number;
}>`
  display: grid;
  grid-template-columns: ${({ $templateColumns }) => $templateColumns};
  grid-template-rows: repeat(
    ${({ $rowCount }) => $rowCount},
    minmax(calc(48px * var(--mfui-density-scale, 1)), auto)
  );
  align-items: stretch;
`;

export const GridRow = styled.div`
  display: contents;
`;

export const VirtualGridRow = styled.div<{
  $templateColumns: string;
}>`
  display: grid;
  grid-template-columns: ${({ $templateColumns }) => $templateColumns};
  align-items: stretch;
  width: 100%;
`;

export const VirtualizedBodyList = styled.div.attrs({
  role: "rowgroup",
  tabIndex: 0,
})`
  width: 100%;
`;

export const HeaderCellFrame = styled.div<
  GridCellStyleProps & {
    $textAlign: "left" | "center" | "right";
    $dividerRight?: boolean;
  }
>`
  ${cellStyles}
  justify-content: ${({ $textAlign }) =>
    $textAlign === "right"
      ? "flex-end"
      : $textAlign === "center"
        ? "center"
        : "flex-start"};
  background: ${Surface.Default.Muted};
  font-weight: 600;

  ${({ $dividerRight }) =>
    $dividerRight &&
    css`
      &::after {
        content: "";
        position: absolute;
        top: var(--data-table-header-divider-inset, ${Padding.s});
        right: 0;
        bottom: var(--data-table-header-divider-inset, ${Padding.s});
        width: 1px;
        background: ${Borders.Default.Muted};
      }
    `}
`;

export const BodyCellFrame = styled.div<
  GridCellStyleProps & {
    $textAlign: "left" | "center" | "right";
    $selected?: boolean;
    $striped?: boolean;
    $spansRows?: boolean;
  }
>`
  ${cellStyles}
  align-items: ${({ $spansRows }) => ($spansRows ? "flex-start" : "center")};
  justify-content: ${({ $textAlign }) =>
    $textAlign === "right"
      ? "flex-end"
      : $textAlign === "center"
        ? "center"
        : "flex-start"};
  background: ${({ $selected, $striped }) =>
    $selected
      ? Surface.Selected.Default
      : $striped
        ? Surface.Default.Muted
        : Surface.Default.Default};
  z-index: ${({ $spansRows }) => ($spansRows ? 1 : "auto")};
`;

export const GroupCellFrame = styled.div<GridCellStyleProps>`
  ${cellStyles}
  background: ${Surface.Default.Muted};
  font-weight: 600;
`;

export const HeaderScrollbarSpacerCell = styled.div`
  background: ${Surface.Default.Muted};
  border-bottom: 1px solid ${Borders.Default.Muted};
`;

export const EmptyCellFrame = styled.div<GridCellStyleProps>`
  ${cellStyles}
  background: ${Surface.Default.Default};
`;

export const HeaderSortButton = styled(Button).attrs({
  type: "button",
  plain: true,
  subtle: true,
})`
  all: unset;
  display: flex;
  align-items: center;
  gap: ${Padding.xs};
  width: 100%;
  min-width: 0;
  min-height: 32px;
  box-sizing: border-box;
  cursor: inherit;
  &,
  & * {
    cursor: inherit;
  }
  &:focus {
    outline: none;
  }
  &:focus {
    background: transparent;
  }
`;

export const CellContent = styled.span<{
  $textAlign: "left" | "center" | "right";
  $fitContent?: boolean;
  $overflow?: DataTableCellOverflow;
}>`
  display: block;
  min-width: 0;
  width: ${({ $fitContent }) => ($fitContent ? "auto" : "100%")};
  flex: ${({ $fitContent }) => ($fitContent ? "0 0 auto" : "1 1 auto")};
  overflow: ${({ $overflow = "ellipsis" }) =>
    $overflow === "ellipsis" ? "hidden" : "visible"};
  text-overflow: ${({ $overflow = "ellipsis" }) =>
    $overflow === "ellipsis" ? "ellipsis" : "clip"};
  white-space: ${({ $overflow = "ellipsis" }) =>
    $overflow === "wrap" ? "normal" : "nowrap"};
  overflow-wrap: ${({ $overflow = "ellipsis" }) =>
    $overflow === "wrap" ? "anywhere" : "normal"};
  text-align: ${({ $textAlign }) => $textAlign};
  ${TypographyStyles.Body}
`;

export const HeaderSortContent = styled.span<{
  $textAlign: "left" | "center" | "right";
}>`
  display: inline-flex;
  align-items: center;
  gap: ${Padding.xs};
  width: 100%;
  min-width: 0;
  justify-content: ${({ $textAlign }) =>
    $textAlign === "right"
      ? "flex-end"
      : $textAlign === "center"
        ? "center"
        : "flex-start"};
`;

export const GroupToggleButton = styled.button`
  width: 100%;
  min-height: 32px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: ${Gap.s};
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: start;
`;

export const ActionMenuRoot = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
`;

export const ActionMenu = styled(SimpleMenu)`
  width: max-content;
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  z-index: 31;
`;

export const ActionsIcon = styled(IconMinor.EllipsisVertical)`
  display: block;
`;

export const ColumnResizeHandle = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  touch-action: none;
  z-index: 3;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: 2px;
    width: 2px;
    background: transparent;
    transition: background ${Motion.duration.fast} ${Motion.easing.standard};
  }

  &:hover::after,
  &:active::after {
    background: ${Focus.Default};
  }
`;
