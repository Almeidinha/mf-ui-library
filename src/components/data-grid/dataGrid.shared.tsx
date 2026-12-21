import { IconMinor } from "components/icon";
import { TransformIconWrapper } from "components/shared-styled-components";
import { Borders, Focus } from "foundation/colors";
import { Padding } from "foundation/spacing";
import { SortDirection } from "helpers/table-helpers";
import { ComponentType } from "react";
import { css } from "styled-components";

import type { RenderedColumn } from "../data-table/dataTable.shared";
import { getResolvedColumnWidth } from "../data-table/dataTable.shared";
import type { FocusableGridCell, GridCellStyleProps } from "./types";

export const CHECKBOX_COLUMN_FIELD = "__checkbox__";

export const HEADER_SCROLLBAR_SPACER = 15;

export const EMPTY_FOCUSABLE_CELLS: FocusableGridCell[] = [];

export const EMPTY_FOCUSABLE_CELL_MAP = new Map<string, FocusableGridCell>();

export const EMPTY_SLOT_OWNER_MAP = new Map<string, string>();

export const cellStyles = css<GridCellStyleProps>`
  box-sizing: border-box;
  min-width: 0;
  display: flex;
  align-items: center;
  padding: var(--data-table-cell-padding, ${Padding.m});
  position: relative;
  overflow: ${({ $allowOverflow }) => ($allowOverflow ? "visible" : "hidden")};
  border-right: ${({ $borderRight }) =>
    $borderRight ? `1px solid ${Borders.Default.Muted}` : "none"};
  border-bottom: ${({ $borderBottom }) =>
    $borderBottom ? `1px solid ${Borders.Default.Muted}` : "none"};
  white-space: ${({ $fitContent }) => ($fitContent ? "nowrap" : "nowrap")};
  text-overflow: ellipsis;
  ${({ $focused, $showCellBorders, $borderRight, $borderBottom }) =>
    $focused &&
    css`
      border-right-color: ${$showCellBorders && $borderRight
        ? Focus.Default
        : "transparent"};
      border-bottom-color: ${$showCellBorders && $borderBottom
        ? Focus.Default
        : "transparent"};
      box-shadow: ${$showCellBorders
        ? [
            `inset 1px 0 0 ${Focus.Default}`,
            `inset 0 1px 0 ${Focus.Default}`,
            !$borderRight ? `inset -1px 0 0 ${Focus.Default}` : null,
            !$borderBottom ? `inset 0 -1px 0 ${Focus.Default}` : null,
          ]
            .filter(Boolean)
            .join(", ")
        : `inset 0 0 0 1px ${Focus.Default}`};
    `}
  ${({ $sticky }) =>
    $sticky &&
    css`
      z-index: 2;
    `}
`;

export function resolveActionFlag<T extends Record<string, unknown>>(
  value: boolean | ((row: T) => boolean) | undefined,
  row: T,
) {
  if (typeof value === "function") {
    return value(row);
  }

  return Boolean(value);
}

export function createGridTemplateColumns<T extends Record<string, unknown>>(
  renderedColumns: RenderedColumn<T>[],
  isResponsive: boolean,
  checkboxSelection: boolean,
  checkboxColumnWidth: number,
  columnWidthMap: Record<string, number>,
  resizedWidths: Record<string, number> = {},
) {
  const columns = renderedColumns.map(({ column, field }) => {
    const resizedWidth = resizedWidths[field];
    if (resizedWidth !== undefined) {
      return `${resizedWidth}px`;
    }

    const estimatedWidth = columnWidthMap[field] ?? 160;
    const resolvedWidth = getResolvedColumnWidth(column);
    const minWidth =
      typeof resolvedWidth === "number"
        ? `${resolvedWidth}px`
        : (resolvedWidth ?? `${estimatedWidth}px`);

    if (!isResponsive) {
      return minWidth;
    }

    if (column.fullWidth || column.width == null) {
      return `minmax(${minWidth}, 1fr)`;
    }

    return minWidth;
  });

  if (checkboxSelection) {
    columns.unshift(`${checkboxColumnWidth}px`);
  }

  return columns.join(" ");
}

export function toGridSpan(start: number, span = 1) {
  return `${start} / span ${span}`;
}

export function getGridBodyBackground(striped: boolean, rowIndex: number) {
  if (!striped) {
    return false;
  }

  return rowIndex % 2 === 1;
}

export function addScrollbarSpacerToSize(size: string, spacer: number) {
  if (spacer <= 0 || !size) {
    return size;
  }

  if (
    size === "auto" ||
    size === "max-content" ||
    size === "min-content" ||
    size === "fit-content"
  ) {
    return size;
  }

  return `calc(${size} + ${spacer}px)`;
}

export function getGridSlotKey(rowIndex: number, colIndex: number) {
  return `${rowIndex}:${colIndex}`;
}

export function getGridCellDomId(key: string) {
  return `data-grid-cell-${key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

export const HEADER_ICON: Record<SortDirection, ComponentType> = {
  ASC: IconMinor.SortDown,
  DESC: IconMinor.SortUp,
  NONE: IconMinor.Sort,
};

export function renderHeaderSortIcon(direction: SortDirection) {
  const SortIcon = HEADER_ICON[direction];

  return (
    <TransformIconWrapper aria-hidden="true">
      <SortIcon />
    </TransformIconWrapper>
  );
}
