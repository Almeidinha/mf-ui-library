import { Checkbox } from "components/checkbox";
import { SimpleMenuItem, useSimpleMenuState } from "components/molecules";
import { Button } from "components/molecules/button";
import { Spinner } from "components/spinner";
import { Label } from "components/typography";
import { Surface } from "foundation/colors";
import { If } from "helpers/nothing";
import { JSX, memo, useRef } from "react";

import { isActionsColumn } from "../table-core/dataTable.shared";
import {
  CHECKBOX_COLUMN_FIELD,
  resolveActionFlag,
  toGridSpan,
} from "./dataGrid.shared";
import {
  ActionMenu,
  ActionMenuRoot,
  ActionsIcon,
  BodyCellFrame,
  CellContent,
  EmptyCellFrame,
  GridRow,
  GroupCellFrame,
  VirtualGridRow,
} from "./dataGrid.styles";
import type {
  ActionDescriptor,
  DataGridDataRowProps,
  DataGridEmptyRowProps,
  DataGridGroupRowProps,
  VirtualizedDataGridGroupRowProps,
  VirtualizedDataGridRowProps,
} from "./types";

export function GridActionsCell<T extends Record<string, unknown>>({
  actions,
  row,
  buttonTabIndex,
  onTriggerRef,
}: {
  actions: ActionDescriptor<T>[];
  row: T;
  buttonTabIndex?: number;
  onTriggerRef?: (node: HTMLButtonElement | null) => void;
}) {
  const { clickOutsideRef, isOpen, close, toggle } = useSimpleMenuState({
    closeOnItemSelect: true,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <ActionMenuRoot ref={clickOutsideRef}>
      <Button
        ref={(node) => {
          triggerRef.current = node;
          onTriggerRef?.(node);
        }}
        plain
        subtle
        type="button"
        tabIndex={buttonTabIndex}
        aria-label="Row actions"
        style={{ minWidth: 32, minHeight: 32 }}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={toggle}
      >
        <ActionsIcon />
      </Button>

      <If is={isOpen}>
        <ActionMenu
          usePortal
          open={isOpen}
          onClose={close}
          anchorRef={triggerRef}
          position="bottom-end"
          zIndex={4000}
        >
          {actions.map((action) => {
            const disabled = resolveActionFlag(action.disabled, row);

            return (
              <SimpleMenuItem
                key={action.key}
                onClick={() => {
                  if (disabled) {
                    return;
                  }

                  action.onClick(row);
                  close();
                }}
                disabled={disabled}
                IconPrefix={action.icon}
                destructive={action.destructive}
              >
                {action.label}
              </SimpleMenuItem>
            );
          })}
        </ActionMenu>
      </If>
    </ActionMenuRoot>
  );
}

export const DataGridEmptyRow = memo(function DataGridEmptyRow({
  emptyMessage,
  loading,
  headerRowCount,
  totalColumnCount,
  showCellBorders,
  hasBorderBottom,
  isFocused,
  getFocusableCellProps,
}: DataGridEmptyRowProps) {
  return (
    <GridRow role="row">
      <EmptyCellFrame
        key="empty"
        $focused={isFocused}
        $showCellBorders={showCellBorders}
        $borderBottom={hasBorderBottom}
        {...getFocusableCellProps({
          key: "empty",
          kind: "empty",
          rowIndex: headerRowCount + 1,
          colIndex: 1,
          rowSpan: 1,
          colSpan: totalColumnCount,
        })}
        style={{
          gridColumn: `1 / span ${totalColumnCount}`,
          gridRow: toGridSpan(1),
        }}
      >
        {loading ? <Spinner small /> : <Label muted>{emptyMessage}</Label>}
      </EmptyCellFrame>
    </GridRow>
  );
});

export const DataGridGroupRow = memo(
  function DataGridGroupRow<T extends Record<string, unknown>>({
    entry,
    rowIndex,
    headerRowCount,
    totalColumnCount,
    showCellBorders,
    hasBorderBottom,
    isFocused,
    renderGroupHeaderContent,
    getFocusableCellProps,
  }: DataGridGroupRowProps<T>) {
    const gridRowStart = rowIndex + 1;

    return (
      <GridRow role="row">
        <GroupCellFrame
          $focused={isFocused}
          $showCellBorders={showCellBorders}
          $borderBottom={hasBorderBottom}
          {...getFocusableCellProps({
            key: `group-row-${entry.key}`,
            kind: "group-row",
            rowIndex: headerRowCount + rowIndex + 1,
            colIndex: 1,
            rowSpan: 1,
            colSpan: totalColumnCount,
            groupKey: entry.key,
            collapsed: entry.collapsed,
            collapsible: entry.collapsible,
          })}
          style={{
            gridColumn: `1 / span ${totalColumnCount}`,
            gridRow: toGridSpan(gridRowStart),
          }}
        >
          {renderGroupHeaderContent(entry)}
        </GroupCellFrame>
      </GridRow>
    );
  },

  function areGroupRowPropsEqual<T extends Record<string, unknown>>(
    previous: DataGridGroupRowProps<T>,
    next: DataGridGroupRowProps<T>,
  ) {
    return (
      previous.entry === next.entry &&
      previous.rowIndex === next.rowIndex &&
      previous.headerRowCount === next.headerRowCount &&
      previous.totalColumnCount === next.totalColumnCount &&
      previous.showCellBorders === next.showCellBorders &&
      previous.hasBorderBottom === next.hasBorderBottom &&
      previous.isFocused === next.isFocused &&
      previous.renderGroupHeaderContent === next.renderGroupHeaderContent &&
      previous.getFocusableCellProps === next.getFocusableCellProps
    );
  },
) as <T extends Record<string, unknown>>(
  props: DataGridGroupRowProps<T>,
) => JSX.Element;

export const DataGridDataRow = memo(
  function DataGridDataRow<T extends Record<string, unknown>>({
    entry,
    rowIndex,
    headerRowCount,
    checkboxSelection,
    lastLeftPinnedField,
    showCellBorders,
    isSelected,
    isStriped,
    activeCellKey,
    resolvedBodyCells,
    shouldRenderBorderRight,
    shouldRenderBorderBottom,
    getFocusableCellProps,
    toggleRowSelection,
    getColumnRawValue,
    cellSelection,
    actionTriggerRefs,
  }: DataGridDataRowProps<T>) {
    const { row, key } = entry;
    const gridRowStart = rowIndex + 1;

    return (
      <GridRow role="row">
        <If is={checkboxSelection}>
          <BodyCellFrame
            key={`${key}-${CHECKBOX_COLUMN_FIELD}`}
            $sticky
            $focused={activeCellKey === `${key}-${CHECKBOX_COLUMN_FIELD}`}
            $textAlign="center"
            $selected={isSelected}
            $striped={isStriped}
            $showCellBorders={showCellBorders}
            $borderRight={Boolean(!lastLeftPinnedField && showCellBorders)}
            $borderBottom={shouldRenderBorderBottom(rowIndex)}
            {...getFocusableCellProps({
              key: `${key}-${CHECKBOX_COLUMN_FIELD}`,
              kind: "body-checkbox",
              rowIndex: headerRowCount + rowIndex + 1,
              colIndex: 1,
              rowSpan: 1,
              colSpan: 1,
              rowKey: key,
              selected: isSelected,
            })}
            style={{
              gridColumn: toGridSpan(1),
              gridRow: toGridSpan(gridRowStart),
              position: "sticky",
              left: 0,
              zIndex: 3,
              background: isSelected
                ? Surface.Selected.Default
                : isStriped
                  ? Surface.Default.Muted
                  : Surface.Default.Default,
            }}
          >
            <Checkbox
              checked={isSelected}
              tabIndex={cellSelection ? -1 : undefined}
              onChange={() => toggleRowSelection(key)}
              aria-label={`Select row ${String(key)}`}
            />
          </BodyCellFrame>
        </If>

        {resolvedBodyCells.map(
          ({ renderedColumn, columnStart, colSpan, rowSpan, rawValue }) => {
            const { field, textAlign, stickyStyle, column } = renderedColumn;
            const resolvedColumnStart = Number(columnStart);
            const gridColumnStart =
              resolvedColumnStart + (checkboxSelection ? 1 : 0);

            if (isActionsColumn(column)) {
              const actions = column
                .getActions(row)
                .filter((action) => !resolveActionFlag(action.hidden, row));

              return (
                <BodyCellFrame
                  key={`${key}-${field}`}
                  $sticky={Boolean(stickyStyle)}
                  $focused={activeCellKey === `${key}-${field}`}
                  $textAlign={textAlign}
                  $fitContent={column.fitContent ?? true}
                  $allowOverflow
                  $selected={isSelected}
                  $striped={isStriped}
                  $spansRows={rowSpan > 1}
                  $showCellBorders={showCellBorders}
                  $borderRight={shouldRenderBorderRight(field, colSpan)}
                  $borderBottom={shouldRenderBorderBottom(rowIndex, rowSpan)}
                  {...getFocusableCellProps({
                    key: `${key}-${field}`,
                    kind: "body-actions",
                    rowIndex: headerRowCount + rowIndex + 1,
                    colIndex: gridColumnStart,
                    rowSpan,
                    colSpan,
                    rowKey: key,
                    selected: isSelected,
                  })}
                  style={{
                    gridColumn: toGridSpan(gridColumnStart, colSpan),
                    gridRow: toGridSpan(gridRowStart, rowSpan),
                    ...stickyStyle,
                    background: isSelected
                      ? Surface.Selected.Default
                      : isStriped
                        ? Surface.Default.Muted
                        : Surface.Default.Default,
                    zIndex: stickyStyle ? 3 : undefined,
                  }}
                >
                  <GridActionsCell
                    actions={actions}
                    row={row}
                    buttonTabIndex={cellSelection ? -1 : undefined}
                    onTriggerRef={(node) => {
                      actionTriggerRefs.current[`${key}-${field}`] = node;
                    }}
                  />
                </BodyCellFrame>
              );
            }

            const resolvedValue = rawValue ?? getColumnRawValue(row, column);
            const content = column.renderCell
              ? column.renderCell(row, resolvedValue)
              : resolvedValue;

            return (
              <BodyCellFrame
                key={`${key}-${field}`}
                $sticky={Boolean(stickyStyle)}
                $focused={activeCellKey === `${key}-${field}`}
                $textAlign={textAlign}
                $fitContent={column.fitContent}
                $selected={isSelected}
                $striped={isStriped}
                $spansRows={rowSpan > 1}
                $showCellBorders={showCellBorders}
                $borderRight={shouldRenderBorderRight(field, colSpan)}
                $borderBottom={shouldRenderBorderBottom(rowIndex, rowSpan)}
                {...getFocusableCellProps({
                  key: `${key}-${field}`,
                  kind: "body-cell",
                  rowIndex: headerRowCount + rowIndex + 1,
                  colIndex: gridColumnStart,
                  rowSpan,
                  colSpan,
                  rowKey: key,
                  selected: isSelected,
                })}
                style={{
                  gridColumn: toGridSpan(gridColumnStart, colSpan),
                  gridRow: toGridSpan(gridRowStart, rowSpan),
                  ...stickyStyle,
                  background: isSelected
                    ? Surface.Selected.Default
                    : isStriped
                      ? Surface.Default.Muted
                      : Surface.Default.Default,
                }}
              >
                <CellContent
                  $textAlign={textAlign}
                  $fitContent={column.fitContent}
                  $overflow={column.overflow}
                >
                  {content}
                </CellContent>
              </BodyCellFrame>
            );
          },
        )}
      </GridRow>
    );
  },
  function areDataRowPropsEqual<T extends Record<string, unknown>>(
    previous: DataGridDataRowProps<T>,
    next: DataGridDataRowProps<T>,
  ) {
    return (
      previous.entry === next.entry &&
      previous.rowIndex === next.rowIndex &&
      previous.headerRowCount === next.headerRowCount &&
      previous.checkboxSelection === next.checkboxSelection &&
      previous.lastLeftPinnedField === next.lastLeftPinnedField &&
      previous.showCellBorders === next.showCellBorders &&
      previous.isSelected === next.isSelected &&
      previous.isStriped === next.isStriped &&
      previous.activeCellKey === next.activeCellKey &&
      previous.resolvedBodyCells === next.resolvedBodyCells &&
      previous.shouldRenderBorderRight === next.shouldRenderBorderRight &&
      previous.shouldRenderBorderBottom === next.shouldRenderBorderBottom &&
      previous.getFocusableCellProps === next.getFocusableCellProps &&
      previous.toggleRowSelection === next.toggleRowSelection &&
      previous.getColumnRawValue === next.getColumnRawValue &&
      previous.cellSelection === next.cellSelection &&
      previous.actionTriggerRefs === next.actionTriggerRefs
    );
  },
) as <T extends Record<string, unknown>>(
  props: DataGridDataRowProps<T>,
) => JSX.Element;

export const VirtualizedDataGridGroupRow = memo(
  function VirtualizedDataGridGroupRow<T extends Record<string, unknown>>({
    entry,
    itemIndex,
    headerRowCount,
    totalColumnCount,
    gridTemplateColumns,
    showCellBorders,
    hasBorderBottom,
    isFocused,
    renderGroupHeaderContent,
    getFocusableCellProps,
  }: VirtualizedDataGridGroupRowProps<T>) {
    return (
      <VirtualGridRow $templateColumns={gridTemplateColumns} role="row">
        <GroupCellFrame
          $focused={isFocused}
          $showCellBorders={showCellBorders}
          $borderBottom={hasBorderBottom}
          {...getFocusableCellProps({
            key: `group-row-${entry.key}`,
            kind: "group-row",
            itemIndex,
            rowIndex: headerRowCount + itemIndex + 1,
            colIndex: 1,
            rowSpan: 1,
            colSpan: totalColumnCount,
            groupKey: entry.key,
            collapsed: entry.collapsed,
            collapsible: entry.collapsible,
          })}
          style={{
            gridColumn: `1 / span ${totalColumnCount}`,
          }}
        >
          {renderGroupHeaderContent(entry)}
        </GroupCellFrame>
      </VirtualGridRow>
    );
  },
) as <T extends Record<string, unknown>>(
  props: VirtualizedDataGridGroupRowProps<T>,
) => JSX.Element;

export const VirtualizedDataGridRow = memo(function VirtualizedDataGridRow<
  T extends Record<string, unknown>,
>({
  entry,
  itemIndex,
  headerRowCount,
  gridTemplateColumns,
  checkboxSelection,
  lastLeftPinnedField,
  showCellBorders,
  isSelected,
  isStriped,
  activeCellKey,
  resolvedBodyCells,
  shouldRenderBorderRight,
  shouldRenderBorderBottom,
  getFocusableCellProps,
  toggleRowSelection,
  getColumnRawValue,
  cellSelection,
  actionTriggerRefs,
}: VirtualizedDataGridRowProps<T>) {
  const { row, key } = entry;

  return (
    <VirtualGridRow $templateColumns={gridTemplateColumns} role="row">
      <If is={checkboxSelection}>
        <BodyCellFrame
          key={`${key}-${CHECKBOX_COLUMN_FIELD}`}
          $sticky
          $focused={activeCellKey === `${key}-${CHECKBOX_COLUMN_FIELD}`}
          $textAlign="center"
          $selected={isSelected}
          $striped={isStriped}
          $showCellBorders={showCellBorders}
          $borderRight={Boolean(!lastLeftPinnedField && showCellBorders)}
          $borderBottom={shouldRenderBorderBottom(itemIndex)}
          {...getFocusableCellProps({
            key: `${key}-${CHECKBOX_COLUMN_FIELD}`,
            kind: "body-checkbox",
            itemIndex,
            rowIndex: headerRowCount + itemIndex + 1,
            colIndex: 1,
            rowSpan: 1,
            colSpan: 1,
            rowKey: key,
            selected: isSelected,
          })}
          style={{
            gridColumn: toGridSpan(1),
            position: "sticky",
            left: 0,
            zIndex: 3,
            background: isSelected
              ? Surface.Selected.Default
              : isStriped
                ? Surface.Default.Muted
                : Surface.Default.Default,
          }}
        >
          <Checkbox
            checked={isSelected}
            tabIndex={cellSelection ? -1 : undefined}
            onChange={() => toggleRowSelection(key)}
            aria-label={`Select row ${String(key)}`}
          />
        </BodyCellFrame>
      </If>

      {resolvedBodyCells.map(
        ({ renderedColumn, columnStart, colSpan, rowSpan, rawValue }) => {
          const { field, textAlign, stickyStyle, column } = renderedColumn;
          const resolvedColumnStart = Number(columnStart);
          const gridColumnStart =
            resolvedColumnStart + (checkboxSelection ? 1 : 0);

          if (isActionsColumn(column)) {
            const actions = column
              .getActions(row)
              .filter((action) => !resolveActionFlag(action.hidden, row));

            return (
              <BodyCellFrame
                key={`${key}-${field}`}
                $sticky={Boolean(stickyStyle)}
                $focused={activeCellKey === `${key}-${field}`}
                $textAlign={textAlign}
                $fitContent={column.fitContent ?? true}
                $allowOverflow
                $selected={isSelected}
                $striped={isStriped}
                $spansRows={rowSpan > 1}
                $showCellBorders={showCellBorders}
                $borderRight={shouldRenderBorderRight(field, colSpan)}
                $borderBottom={shouldRenderBorderBottom(itemIndex, rowSpan)}
                {...getFocusableCellProps({
                  key: `${key}-${field}`,
                  kind: "body-actions",
                  itemIndex,
                  rowIndex: headerRowCount + itemIndex + 1,
                  colIndex: gridColumnStart,
                  rowSpan,
                  colSpan,
                  rowKey: key,
                  selected: isSelected,
                })}
                style={{
                  gridColumn: toGridSpan(gridColumnStart, colSpan),
                  ...stickyStyle,
                  background: isSelected
                    ? Surface.Selected.Default
                    : isStriped
                      ? Surface.Default.Muted
                      : Surface.Default.Default,
                  zIndex: stickyStyle ? 3 : undefined,
                }}
              >
                <GridActionsCell
                  actions={actions}
                  row={row}
                  buttonTabIndex={cellSelection ? -1 : undefined}
                  onTriggerRef={(node) => {
                    actionTriggerRefs.current[`${key}-${field}`] = node;
                  }}
                />
              </BodyCellFrame>
            );
          }

          const resolvedValue = rawValue ?? getColumnRawValue(row, column);
          const content = column.renderCell
            ? column.renderCell(row, resolvedValue)
            : resolvedValue;

          return (
            <BodyCellFrame
              key={`${key}-${field}`}
              $sticky={Boolean(stickyStyle)}
              $focused={activeCellKey === `${key}-${field}`}
              $textAlign={textAlign}
              $fitContent={column.fitContent}
              $selected={isSelected}
              $striped={isStriped}
              $spansRows={rowSpan > 1}
              $showCellBorders={showCellBorders}
              $borderRight={shouldRenderBorderRight(field, colSpan)}
              $borderBottom={shouldRenderBorderBottom(itemIndex, rowSpan)}
              {...getFocusableCellProps({
                key: `${key}-${field}`,
                kind: "body-cell",
                itemIndex,
                rowIndex: headerRowCount + itemIndex + 1,
                colIndex: gridColumnStart,
                rowSpan,
                colSpan,
                rowKey: key,
                selected: isSelected,
              })}
              style={{
                gridColumn: toGridSpan(gridColumnStart, colSpan),
                ...stickyStyle,
                background: isSelected
                  ? Surface.Selected.Default
                  : isStriped
                    ? Surface.Default.Muted
                    : Surface.Default.Default,
              }}
            >
              <CellContent
                $textAlign={textAlign}
                $fitContent={column.fitContent}
                $overflow={column.overflow}
              >
                {content}
              </CellContent>
            </BodyCellFrame>
          );
        },
      )}
    </VirtualGridRow>
  );
}) as <T extends Record<string, unknown>>(
  props: VirtualizedDataGridRowProps<T>,
) => JSX.Element;
