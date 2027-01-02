import { Checkbox, CheckboxProps } from "components/checkbox";
import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import {
  SimpleMenu,
  SimpleMenuItem,
  useSimpleMenuState,
} from "components/molecules";
import { Button } from "components/molecules/button";
import { VisuallyHidden } from "components/shared-styled-components";
import { DataTableCellOverflow } from "components/table-core/types";
import { Label } from "components/typography";
import { Borders, Focus, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { If, Nothing } from "helpers/nothing";
import { is, isDefined, isString } from "helpers/safe-navigation";
import { SortDirection } from "helpers/table-helpers";
import {
  Children,
  cloneElement,
  ComponentType,
  CSSProperties,
  isValidElement,
  ReactElement,
  TdHTMLAttributes,
  ThHTMLAttributes,
  useRef,
} from "react";
import { css, styled } from "styled-components";

import { TransformIconWrapper } from "../shared-styled-components";
import {
  getDataTableCellPadding,
  getDataTableHeaderDividerInset,
} from "../table-core/dataTableSizing";
import type { DataTableSize } from "../table-core/types";

type TableHeadSelectProps = Omit<CheckboxProps<true>, "size"> & {
  dividerRight?: boolean;
  tableSize?: DataTableSize;
};
type TableBodySelectProps = Omit<CheckboxProps<false>, "size"> & {
  selected?: boolean;
  tableSize?: DataTableSize;
};
type TableBodyActionProps = PropsWithChildren<{
  onClick?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  icon?: ComponentType;
}>;

type TableHeaderCellProps = FC<ITableHeadProps> & {
  Select: FC<TableHeadSelectProps>;
  Actions: FC<ITableHeadProps>;
};

type TableBodyCellProps = FC<ITableCellProps> & {
  Select: FC<TableBodySelectProps>;
  Actions: FC<ITableCellProps>;
  Action: FC<TableBodyActionProps>;
};

export interface ITableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  isPlaceholder?: boolean;
  sort?: "ASC" | "DESC" | "NONE";
  onSortClick?: () => void;
  dividerRight?: boolean;
  size?: DataTableSize;
}

export interface ITableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  fitContent?: boolean;
  allowOverflow?: boolean;
  overflow?: DataTableCellOverflow;
  size?: DataTableSize;
}

type TableCssVariables = CSSProperties & {
  "--data-table-cell-padding"?: string;
  "--data-table-header-divider-inset"?: string;
};

function getCellOverflowStyles(overflow: DataTableCellOverflow) {
  if (overflow === "wrap") {
    return css`
      overflow: visible;
      text-overflow: clip;
      white-space: normal;
      overflow-wrap: anywhere;
    `;
  }

  if (overflow === "visible") {
    return css`
      overflow: visible;
      text-overflow: clip;
      white-space: nowrap;
    `;
  }

  return css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `;
}

export const Table = styled.table<{
  $bordered?: boolean;
  $cellBorders?: "all" | "horizontal";
  $width?: number | string;
  $minWidth?: number | string;
  /** Corner radius for the bordered table (default Radii.md). Corner
   *  cells clip to it; pass "0px" for flush/square corners. */
  $radius?: string;
}>`
  --mf-table-corner-radius: ${({ $radius }) => $radius ?? Radii.md};
  width: ${({ $width }) =>
    $width ? (typeof $width === "number" ? `${$width}px` : $width) : "100%"};
  min-width: ${({ $minWidth }) =>
    $minWidth
      ? typeof $minWidth === "number"
        ? `${$minWidth}px`
        : $minWidth
      : "auto"};
  border-spacing: 0;
  table-layout: fixed;
  word-break: break-word;
  border: ${({ $bordered = true }) =>
    $bordered ? `1px solid ${Borders.Default.Default}` : "none"};

  ${({ $bordered = true }) =>
    $bordered
      ? css`
          ${shadowMd}
          border-radius: var(--mf-table-corner-radius);

          /* Clip corner cell backgrounds to the table radius. Row (tr)
             striped/selected backgrounds show through transparent cells,
             so corner td's inherit the row background for the clip to
             apply to them. No overflow:hidden on the table itself: it
             would break position:sticky cells (DataTable pinned
             columns) whose scroll container is an ancestor. */
          thead tr:first-child th:first-child {
            border-top-left-radius: var(--mf-table-corner-radius);
          }

          thead tr:first-child th:last-child {
            border-top-right-radius: var(--mf-table-corner-radius);
          }

          thead:last-child tr:last-child th:first-child {
            border-bottom-left-radius: var(--mf-table-corner-radius);
          }

          thead:last-child tr:last-child th:last-child {
            border-bottom-right-radius: var(--mf-table-corner-radius);
          }

          /* No-thead tables: the first tbody row is at the top edge. */
          tbody:first-child tr:first-child td:first-child {
            border-top-left-radius: var(--mf-table-corner-radius);
            background-color: inherit;
          }

          tbody:first-child tr:first-child td:last-child {
            border-top-right-radius: var(--mf-table-corner-radius);
            background-color: inherit;
          }

          tbody:last-of-type tr:last-child td:first-child {
            border-bottom-left-radius: var(--mf-table-corner-radius);
            background-color: inherit;
          }

          tbody:last-of-type tr:last-child td:last-child {
            border-bottom-right-radius: var(--mf-table-corner-radius);
            background-color: inherit;
          }
        `
      : ""}

  ${({ $cellBorders }) => {
    if ($cellBorders === "all") {
      return css`
        thead th:not(:last-child) {
          border-inline-end-width: 1px;
          border-inline-end-style: solid;
          border-inline-end-color: ${Borders.Default.Muted};
        }

        tbody td {
          border-inline-end-width: 1px;
          border-inline-end-style: solid;
          border-inline-end-color: ${Borders.Default.Muted};
          border-bottom-width: 1px;
          border-bottom-style: solid;
          border-bottom-color: ${Borders.Default.Muted};
          box-sizing: border-box;
        }

        tbody td:last-child,
        tbody td[style*="position: sticky"][style*="right: 0px"] {
          border-inline-end-width: 0;
          border-inline-end-style: none;
          border-inline-end-color: transparent;
        }

        tbody tr:last-child td {
          border-bottom-width: 0;
          border-bottom-style: none;
          border-bottom-color: transparent;
        }
      `;
    }

    if ($cellBorders === "horizontal") {
      return css`
        tbody td {
          border-bottom-width: 1px;
          border-bottom-style: solid;
          border-bottom-color: ${Borders.Default.Muted};
          box-sizing: border-box;
        }

        tbody tr:last-child td {
          border-bottom-width: 0;
          border-bottom-style: none;
          border-bottom-color: transparent;
        }
      `;
    }

    return "";
  }}
`;

export const TableBody = styled.tbody<{
  $striped?: boolean;
}>`
  ${({ $striped = true }) =>
    $striped
      ? css`
          tr:nth-child(odd):not([aria-selected="true"]) {
            background-color: ${Surface.Default.Default};
          }

          tr:nth-child(even):not([aria-selected="true"]) {
            background-color: ${Surface.Default.Muted};
          }
        `
      : css`
          tr:not([aria-selected="true"]) {
            background-color: ${Surface.Default.Default};
          }
        `}
`;

export const TableHeaderFrame = styled.th.attrs({ scope: "col" })<{
  $bordered?: boolean;
  $dividerRight?: boolean;
}>`
  text-align: start;
  padding: var(--data-table-cell-padding, ${Padding.m});
  position: relative;
  border-top: ${({ $bordered = true }) =>
    $bordered ? "none" : `1px solid ${Borders.Default.Muted}`};
  border-bottom: 1px solid ${Borders.Default.Muted};
  background-color: ${Surface.Default.Muted};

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

const TableBodyCellFrame = styled.td<{
  $fitContent?: boolean;
  $allowOverflow?: boolean;
  $overflow?: DataTableCellOverflow;
}>`
  padding: var(--data-table-cell-padding, ${Padding.m});
  ${TypographyStyles.Body}
  position: relative;

  ${({ $fitContent }) =>
    is($fitContent)
      ? css`
          white-space: nowrap;
          width: 1%;
        `
      : ""}

  ${({ $allowOverflow, $overflow = "ellipsis" }) =>
    $allowOverflow
      ? css`
          overflow: visible;
        `
      : getCellOverflowStyles($overflow)}
`;

export const TableRow = styled.tr.attrs<{ selected?: boolean }>(
  ({ selected }) => ({
    "aria-selected": selected ? "true" : undefined,
  }),
)`
  ${({ selected }) =>
    selected &&
    css`
      background-color: ${Surface.Selected.Default};
    `}
`;

export const TableHead = styled.thead``;

const TableCellSelectSelectFrame = styled.td`
  padding: var(--data-table-cell-padding, ${Padding.m});
`;

const Controls = styled(IconMinor.EllipsisVertical)`
  display: block;
`;

const ActionsCell = styled.div<{ $isOpen: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  z-index: ${({ $isOpen }) => ($isOpen ? 20 : "auto")};
`;

const SortButton = styled(Button).attrs({
  type: "button",
  plain: true,
  subtle: true,
})`
  all: unset;
  display: inline-flex;
  align-items: center;
  gap: ${Padding.xs};
  min-height: 32px;
  box-sizing: border-box;
  cursor: pointer;

  /* all: unset above would otherwise erase the focus indicator. */
  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 2px;
    border-radius: ${Radii.lg};
  }
`;

const HEADER_ICON: Record<SortDirection, ComponentType> = {
  ASC: IconMinor.SortDown,
  DESC: IconMinor.SortUp,
  NONE: IconMinor.Sort,
};

function renderHeaderSortIcon(direction: SortDirection) {
  const SortIcon = HEADER_ICON[direction];

  return (
    <TransformIconWrapper aria-hidden="true">
      <SortIcon />
    </TransformIconWrapper>
  );
}

function isTDActionElement(
  child: unknown,
): child is ReactElement<TableBodyActionProps> {
  return isValidElement(child) && child.type === TableCellAction;
}

export const TableHeaderCell: TableHeaderCellProps = function TableHeaderCell({
  sort,
  isPlaceholder,
  onSortClick,
  dividerRight,
  size = "medium",
  children,
  ...htmlProps
}) {
  const cssVariables: TableCssVariables = {
    "--data-table-cell-padding": getDataTableCellPadding(size),
    "--data-table-header-divider-inset": getDataTableHeaderDividerInset(size),
  };

  const content = (
    <Flex>
      {isString(children) ? (
        <Label strong muted>
          {children}
        </Label>
      ) : (
        children
      )}
      {isDefined(sort) ? renderHeaderSortIcon(sort) : <Nothing />}
    </Flex>
  );

  return (
    <TableHeaderFrame
      {...htmlProps}
      $dividerRight={dividerRight}
      style={{ ...cssVariables, ...htmlProps.style }}
      aria-sort={
        sort === undefined
          ? undefined
          : sort === "ASC"
            ? "ascending"
            : sort === "DESC"
              ? "descending"
              : "none"
      }
    >
      <If is={!is(isPlaceholder)}>
        {isDefined(sort) ? (
          <SortButton onClick={onSortClick}>{content}</SortButton>
        ) : (
          content
        )}
      </If>
    </TableHeaderFrame>
  );
};

export const TableBodyCell: TableBodyCellProps = function TableBodyCell({
  fitContent,
  allowOverflow,
  overflow,
  size = "medium",
  style,
  ...props
}) {
  const cssVariables: TableCssVariables = {
    "--data-table-cell-padding": getDataTableCellPadding(size),
    "--data-table-header-divider-inset": getDataTableHeaderDividerInset(size),
  };

  return (
    <TableBodyCellFrame
      {...props}
      $fitContent={fitContent}
      $allowOverflow={allowOverflow}
      $overflow={overflow}
      style={{ ...cssVariables, ...style }}
    />
  );
};

const TableHeadSelect: FC<TableHeadSelectProps> = function TableHeadSelect({
  style,
  dividerRight,
  tableSize = "medium",
  ...rest
}: TableHeadSelectProps) {
  const cssVariables: TableCssVariables = {
    "--data-table-cell-padding": getDataTableCellPadding(tableSize),
    "--data-table-header-divider-inset":
      getDataTableHeaderDividerInset(tableSize),
  };

  // Tri-state contract: checked=true -> check, checked=false -> empty,
  // checked=undefined -> indeterminate dash (partial selection). An
  // explicit indeterminate prop always wins. (Previously indeterminate
  // was forced, so the header could never show a check or an empty box.)
  const { checked, indeterminate: indeterminateProp, ...checkboxRest } = rest;
  const indeterminate = indeterminateProp ?? checked === undefined;

  return (
    <TableHeaderFrame
      style={{ ...cssVariables, ...style }}
      $dividerRight={dividerRight}
    >
      <Checkbox
        aria-label="Select all rows"
        {...checkboxRest}
        checked={checked}
        indeterminate={indeterminate}
      />
    </TableHeaderFrame>
  );
};

const TableCellSelect: FC<TableBodySelectProps> = function TableCellSelect({
  style,
  selected,
  checked: checkedProp,
  tableSize = "medium",
  ...rest
}) {
  const checked = is(checkedProp) || is(selected);
  const cssVariables: TableCssVariables = {
    "--data-table-cell-padding": getDataTableCellPadding(tableSize),
    "--data-table-header-divider-inset":
      getDataTableHeaderDividerInset(tableSize),
  };

  return (
    <TableCellSelectSelectFrame style={{ ...cssVariables, ...style }}>
      <Checkbox aria-label="Select row" {...rest} checked={checked} />
    </TableCellSelectSelectFrame>
  );
};

const TableHeadActions: FC<ITableHeadProps> = function TableHeadActions(
  props: ITableHeadProps,
) {
  return (
    <TableHeaderCell {...props}>
      <VisuallyHidden>Actions</VisuallyHidden>
    </TableHeaderCell>
  );
};

const TableCellAction: FC<TableBodyActionProps> = function TableCellAction({
  children,
  icon,
  disabled,
  onClick,
  destructive,
}) {
  return (
    <SimpleMenuItem
      onClick={onClick}
      disabled={disabled}
      IconPrefix={icon}
      destructive={destructive}
    >
      {children}
    </SimpleMenuItem>
  );
};

const TableCellActions: FC<ITableCellProps> = function TableCellActions({
  children,
  ...tdProps
}: ITableCellProps) {
  const { clickOutsideRef, close, isOpen, onItemSelect, toggle } =
    useSimpleMenuState({
      closeOnItemSelect: true,
    });

  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const items = Children.map(children, (child) => {
    if (!isTDActionElement(child)) {
      return child;
    }

    const { onClick, disabled } = child.props;

    return cloneElement(child, {
      onClick: () => {
        if (disabled) {
          return;
        }
        onClick?.();
        onItemSelect();
      },
    });
  });

  return (
    <TableBodyCell
      {...tdProps}
      fitContent
      allowOverflow
      style={{
        ...tdProps.style,
        zIndex: isOpen ? 30 : tdProps.style?.zIndex,
      }}
    >
      <ActionsCell ref={clickOutsideRef} $isOpen={isOpen}>
        <Button
          ref={triggerRef}
          plain
          subtle
          type="button"
          aria-label="Row actions"
          style={{ minWidth: 32, minHeight: 32 }}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={toggle}
        >
          <Controls />
        </Button>

        <If is={isOpen}>
          <SimpleMenu
            usePortal
            open={isOpen}
            onClose={close}
            anchorRef={triggerRef}
            position="bottom-end"
            width="max-content"
            zIndex={4000}
          >
            {items}
          </SimpleMenu>
        </If>
      </ActionsCell>
    </TableBodyCell>
  );
};

TableHeaderCell.Select = TableHeadSelect;
TableHeaderCell.Actions = TableHeadActions;
TableBodyCell.Select = TableCellSelect;
TableBodyCell.Actions = TableCellActions;
TableBodyCell.Action = TableCellAction;
