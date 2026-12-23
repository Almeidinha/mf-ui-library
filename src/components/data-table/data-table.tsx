import { Checkbox } from "components/checkbox";
import { IconMinor } from "components/icon";
import { InputText } from "components/input-field";
import { Flex } from "components/layout";
import { Pagination } from "components/pagination";
import {
  DirectionalIcon,
  VisuallyHidden,
} from "components/shared-styled-components";
import { Spinner } from "components/spinner";
import {
  Table,
  TableBody,
  TableBodyCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "components/table";
import type {
  GroupedBodyEntry,
  HeaderCellDescriptor,
  RenderedColumn,
} from "components/table-core/dataTable.shared";
import {
  getColumnId,
  getDefaultGroupLabel,
  getResolvedColumnWidth,
  getTextAlign,
  isActionsColumn,
} from "components/table-core/dataTable.shared";
import { DataTableAdvancedFilters } from "components/table-core/DataTableAdvancedFilters";
import { getAggregateValue } from "components/table-core/dataTableAggregation.shared";
import { DataTableColumnFilter as ColumnFilterControl } from "components/table-core/DataTableColumnFilter";
import { upsertColumnFilter } from "components/table-core/dataTableColumnFilters.shared";
import { DataTableColumnManager } from "components/table-core/DataTableColumnManager";
import {
  getDataTableCellPadding,
  getDataTableHeaderDividerInset,
  getDataTableShellPadding,
} from "components/table-core/dataTableSizing";
import { isRegularColumn } from "components/table-core/dataTableState.shared";
import type { DataTableProps } from "components/table-core/types";
import { useDataTable } from "components/table-core/useDataTable";
import {
  type ResolvedBodyCell,
  useDataTableBodySpans,
} from "components/table-core/useDataTableBodySpans";
import { useDataTableColumnGrouping } from "components/table-core/useDataTableColumnGrouping";
import { useDataTablePinnedStyles } from "components/table-core/useDataTablePinnedStyles";
import { useDataTableRowGrouping } from "components/table-core/useDataTableRowGrouping";
import { Label } from "components/typography";
import { Borders, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Gap, Padding } from "foundation/spacing";
import { toCssSize } from "helpers/css-helpers";
import { If } from "helpers/nothing";
import React from "react";
import { styled } from "styled-components";

const TableFrame = styled.div<{
  $responsive: boolean;
  $borderTop?: boolean;
  $borderBottom?: boolean;
  $minHeight?: string;
  $maxHeight?: string;
}>`
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  min-width: 0;
  min-height: ${({ $minHeight }) => $minHeight};
  max-height: ${({ $maxHeight }) => $maxHeight};
  border-top: ${({ $borderTop }) =>
    $borderTop ? `1px solid ${Borders.Default.Default}` : "none"};
  border-bottom: ${({ $borderBottom }) =>
    $borderBottom ? `1px solid ${Borders.Default.Default}` : "none"};
  overflow: hidden;

  & table {
    display: ${(props) => (props.$responsive ? "table" : "block")};
    border: none;
    box-shadow: none;
  }
`;

const TableFootFrame = styled.tfoot``;

const TableFooterCell = styled.td`
  padding: var(--data-table-cell-padding, 16px);
  background: ${Surface.Default.Muted};
  border-top: 1px solid ${Borders.Default.Default};
  box-sizing: border-box;
  font-variant-numeric: tabular-nums;
`;

const TableScroll = styled.div`
  width: 100%;
  min-width: 0;
  /* The table scrolls inside; it must not widen the page. */
  contain: inline-size;
  min-height: 0;
  overflow: auto;
`;

const TableContainer = styled(Flex)`
  position: relative;
  flex-direction: column;
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  overflow: hidden;
  ${shadowMd};
  background: ${Surface.Default.Default};
`;

export const TableSibling = styled(Flex)`
  justify-content: space-between;
  align-items: center;
  padding: var(--data-table-shell-padding, ${Padding.m});
`;

const checkboxStickyStyle: React.CSSProperties = {
  position: "sticky",
  left: 0,
  background: "inherit",
};

const GroupToggleButton = styled.button`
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

type DataTableCssVariables = React.CSSProperties & {
  "--data-table-cell-padding"?: string;
  "--data-table-header-divider-inset"?: string;
  "--data-table-shell-padding"?: string;
};

function resolveActionFlag<T extends Record<string, unknown>>(
  value: boolean | ((row: T) => boolean) | undefined,
  row: T,
) {
  if (typeof value === "function") {
    return value(row);
  }

  return Boolean(value);
}

export function DataTable<T extends Record<string, unknown>>(
  props: DataTableProps<T>,
) {
  const {
    searchable = false,
    columns,
    columnGroups: rawColumnGroups,
    searchPlaceholder = "Search...",
    searchDebounce = 250,
    checkboxSelection = false,
    emptyMessage = "No rows found.",
    showBackdrop,
    mode,
    layoutMode = "responsive",
    size = "medium",
    tableWidth,
    minTableWidth,
    minTableHeight,
    maxTableHeight = "max-content",
    striped = true,
    showCellBorders = false,
    manageColumns = false,
    rowGrouping: rawRowGrouping,
  } = props;

  const tableAreaRef = React.useRef<HTMLDivElement | null>(null);
  const isResponsive = layoutMode === "responsive";
  const tableCssVariables: DataTableCssVariables = React.useMemo(
    () => ({
      "--data-table-cell-padding": getDataTableCellPadding(size),
      "--data-table-header-divider-inset": getDataTableHeaderDividerInset(size),
      "--data-table-shell-padding": getDataTableShellPadding(size),
    }),
    [size],
  );

  const {
    search,
    setSearch,
    advancedFilters,
    setAdvancedFilters,
    searchableColumns,

    sortField,
    sortDirection,
    toggleSort,

    page,
    setPage,
    pageSize,
    setPageSize,
    pageSizeOptions,
    paginated,
    totalRows,
    totalPages,
    loading,

    visibleRows,
    visibleColumns,

    selectedKeys,
    selectedKeySet,
    setSelectedKeys,
    toggleRow,

    columnVisibility,
    toggleColumnVisibility,
    resetColumnVisibility,

    columnOrder,
    setColumnOrder,
    resetColumnOrder,

    pinnedColumns,
    pinColumn,
    resetPinnedColumns,

    getRowKey,
    getColumnRawValue,
    columnFilters,
    setColumnFilters,
    filteredRows,
  } = useDataTable(props);

  const colSpan = visibleColumns.length + (checkboxSelection ? 1 : 0);
  const showFooter = visibleColumns.some(
    (column) => isRegularColumn(column) && column.aggregate !== undefined,
  );

  const {
    checkboxColumnWidth,
    leftPinnedSet,
    rightPinnedSet,
    lastLeftPinnedField,
    firstRightPinnedField,
    leftOffsets,
    rightOffsets,
    computedColumnWidth,
    stickyStyles,
  } = useDataTablePinnedStyles({
    visibleColumns,
    pinnedColumns,
    checkboxSelection,
    borderColor: Borders.Default.Default,
  });

  const renderedColumns = React.useMemo<RenderedColumn<T>[]>(() => {
    return visibleColumns.map((column) => {
      const field = getColumnId(column);
      const sortable = !isActionsColumn(column) && column.sortable;

      return {
        column,
        field,
        sortable,
        currentSort: sortField === field ? sortDirection : "NONE",
        textAlign: getTextAlign(column.align),
        stickyStyle: stickyStyles[field],
      };
    });
  }, [visibleColumns, sortField, sortDirection, stickyStyles]);

  const { hasGroupedHeaders, headerRowCount, headerRows } =
    useDataTableColumnGrouping({
      columnGroups: rawColumnGroups,
      renderedColumns,
    });

  const {
    groupedBodyEntries,
    toggleAllExpanded,
    selectAllState,
    toggleGroup,
    renderGroupHeader,
  } = useDataTableRowGrouping({
    rowGrouping: rawRowGrouping,
    visibleRows,
    getRowKey,
    checkboxSelection,
    selectedKeys,
    selectedKeySet,
    setSelectedKeys,
  });

  const bodySpanState = useDataTableBodySpans<T>({
    groupedBodyEntries,
    renderedColumns,
    getColumnRawValue,
  });
  const { hasBodySpans, bodyCellsByKey } = bodySpanState;

  const cellBorderMode = React.useMemo(() => {
    if (!showCellBorders) {
      return undefined;
    }

    return lastLeftPinnedField || firstRightPinnedField ? "horizontal" : "all";
  }, [showCellBorders, lastLeftPinnedField, firstRightPinnedField]);

  const defaultBodyCells = React.useMemo<ResolvedBodyCell<T>[]>(
    () =>
      renderedColumns.map((renderedColumn, columnIndex) => ({
        renderedColumn,
        columnStart: columnIndex + 1,
        colSpan: 1,
        rowSpan: 1,
        rawValue: undefined,
      })),
    [renderedColumns],
  );

  const lastVisibleField = renderedColumns[renderedColumns.length - 1]?.field;

  const shouldRenderHeaderDivider = React.useCallback(
    (field: string) => {
      if (showCellBorders) {
        return false;
      }

      if (!field || field === lastVisibleField) {
        return false;
      }

      if (field === lastLeftPinnedField || field === firstRightPinnedField) {
        return false;
      }

      return true;
    },
    [
      showCellBorders,
      lastVisibleField,
      lastLeftPinnedField,
      firstRightPinnedField,
    ],
  );

  const renderSelectAllHeader = React.useCallback(
    (rowSpan?: number) => {
      const sharedStyle = {
        ...checkboxStickyStyle,
        background: Surface.Default.Muted,
        borderRight:
          showCellBorders && !lastLeftPinnedField
            ? `1px solid ${Borders.Default.Default}`
            : undefined,
      };

      if (rowSpan) {
        return (
          <TableHeaderCell
            rowSpan={rowSpan}
            style={sharedStyle}
            dividerRight={!showCellBorders && visibleColumns.length > 0}
          >
            <Checkbox
              checked={selectAllState}
              onChange={toggleAllExpanded}
              indeterminate
              aria-label="Select all rows"
            />
            <VisuallyHidden>Select all rows</VisuallyHidden>
          </TableHeaderCell>
        );
      }

      return (
        <TableHeaderCell
          style={sharedStyle}
          dividerRight={!showCellBorders && visibleColumns.length > 0}
        >
          <Checkbox
            checked={selectAllState}
            onChange={toggleAllExpanded}
            indeterminate
            aria-label="Select all rows"
          />
          <VisuallyHidden>Select all rows</VisuallyHidden>
        </TableHeaderCell>
      );
    },
    [
      lastLeftPinnedField,
      selectAllState,
      toggleAllExpanded,
      showCellBorders,
      visibleColumns.length,
    ],
  );

  const renderColumnHeaderCell = React.useCallback(
    (renderedColumn: RenderedColumn<T>, rowSpan?: number) => {
      const { field, sortable, currentSort, textAlign, stickyStyle, column } =
        renderedColumn;
      const activeFilter = columnFilters.find(
        (filter) => filter.field === field,
      );
      const filterable = isRegularColumn(column) && column.filterable;

      return (
        <TableHeaderCell
          key={field}
          rowSpan={rowSpan}
          dividerRight={shouldRenderHeaderDivider(field)}
          sort={sortable ? currentSort : undefined}
          onSortClick={() => toggleSort(field, sortable)}
          style={{
            textAlign,
            ...stickyStyle,
            background: Surface.Default.Muted,
          }}
          title={column.description}
        >
          <Flex align="center" gap={Gap.xxxs} style={{ minWidth: 0 }}>
            {typeof column.headerName === "string" ? (
              <Label strong muted>
                {column.headerName}
              </Label>
            ) : (
              (column.headerName ??
              (isActionsColumn(column) ? (
                <VisuallyHidden>Actions</VisuallyHidden>
              ) : null))
            )}

            {filterable ? (
              <ColumnFilterControl
                field={field}
                label={
                  typeof column.headerName === "string"
                    ? column.headerName
                    : field
                }
                operators={column.filterOperators}
                filter={activeFilter}
                onChange={(filter) =>
                  setColumnFilters(upsertColumnFilter(columnFilters, filter))
                }
                onClear={() =>
                  setColumnFilters(
                    columnFilters.filter((filter) => filter.field !== field),
                  )
                }
              />
            ) : null}
          </Flex>
        </TableHeaderCell>
      );
    },
    [toggleSort, shouldRenderHeaderDivider, columnFilters, setColumnFilters],
  );

  const getGroupHeaderStickyStyle = React.useCallback(
    (leafColumns: RenderedColumn<T>[]) => {
      const leafFields = leafColumns.map(({ field }) => field);
      const allPinnedLeft = leafFields.every((field) =>
        leftPinnedSet.has(field),
      );
      const allPinnedRight = leafFields.every((field) =>
        rightPinnedSet.has(field),
      );
      const firstField = leafFields[0];
      const lastField = leafFields[leafFields.length - 1];

      if (allPinnedLeft) {
        return {
          position: "sticky" as const,
          left: leftOffsets[firstField],
          zIndex: 3,
          background: Surface.Default.Muted,
          borderRight:
            lastField === lastLeftPinnedField
              ? `1px solid ${Borders.Default.Default}`
              : undefined,
        };
      }

      if (allPinnedRight) {
        return {
          position: "sticky" as const,
          right: rightOffsets[firstField],
          zIndex: 3,
          background: Surface.Default.Muted,
          borderLeft:
            firstField === firstRightPinnedField
              ? `1px solid ${Borders.Default.Default}`
              : undefined,
        };
      }

      return undefined;
    },
    [
      leftPinnedSet,
      rightPinnedSet,
      leftOffsets,
      rightOffsets,
      lastLeftPinnedField,
      firstRightPinnedField,
    ],
  );

  const renderGroupHeaderContent = React.useCallback(
    (entry: Extract<GroupedBodyEntry<T>, { type: "group" }>) => {
      const content = renderGroupHeader ? (
        renderGroupHeader(
          entry.value,
          entry.rows,
          entry.collapsed,
          entry.depth,
          entry.path,
        )
      ) : (
        <Label strong>{getDefaultGroupLabel(entry.value)}</Label>
      );

      if (!entry.collapsible) {
        return content;
      }

      return (
        <GroupToggleButton
          type="button"
          aria-label={getDefaultGroupLabel(entry.value)}
          onClick={() => toggleGroup(entry.key)}
          style={{ paddingInlineStart: entry.depth * 16 }}
        >
          {entry.collapsed ? (
            <DirectionalIcon>
              <IconMinor.ChevronRightSolid />
            </DirectionalIcon>
          ) : (
            <IconMinor.ChevronDownSolid />
          )}
          {content}
        </GroupToggleButton>
      );
    },
    [renderGroupHeader, toggleGroup],
  );

  return (
    <TableContainer ref={tableAreaRef} style={tableCssVariables}>
      <If is={searchable || manageColumns}>
        <TableSibling gap={Gap.m}>
          <Flex align="center" gap={Gap.xs}>
            <If is={searchable}>
              <InputText
                value={search}
                onChange={setSearch}
                placeholder={searchPlaceholder}
              />
            </If>

            <If is={Boolean(searchable && searchableColumns.length > 0)}>
              <DataTableAdvancedFilters
                searchableColumns={searchableColumns}
                filters={advancedFilters}
                onChange={setAdvancedFilters}
                searchDebounce={searchDebounce}
              />
            </If>
          </Flex>

          <Flex align="center" gap={Gap.xs}>
            <If is={manageColumns}>
              <DataTableColumnManager
                columns={columns}
                columnVisibility={columnVisibility}
                toggleColumnVisibility={toggleColumnVisibility}
                resetColumnVisibility={resetColumnVisibility}
                pinnedColumns={pinnedColumns}
                pinColumn={pinColumn}
                resetPinnedColumns={resetPinnedColumns}
                columnOrder={columnOrder}
                setColumnOrder={setColumnOrder}
                resetColumnOrder={resetColumnOrder}
                mode={mode}
                showBackdrop={showBackdrop}
                inlineContainerRef={tableAreaRef}
              />
            </If>
          </Flex>
        </TableSibling>
      </If>

      <TableFrame
        $responsive={isResponsive}
        $borderTop={searchable || manageColumns}
        $borderBottom={paginated}
        $minHeight={toCssSize(minTableHeight)}
        $maxHeight={toCssSize(maxTableHeight)}
        style={tableCssVariables}
      >
        <TableScroll tabIndex={0}>
          <Table
            $cellBorders={cellBorderMode}
            $width={isResponsive ? "100%" : tableWidth || "auto"}
            $minWidth={
              isResponsive ? undefined : minTableWidth || computedColumnWidth
            }
          >
            <colgroup>
              <If is={checkboxSelection}>
                <col
                  style={{
                    width: checkboxColumnWidth,
                    minWidth: checkboxColumnWidth,
                  }}
                />
              </If>

              {renderedColumns.map(({ column, field }) => {
                const width = getResolvedColumnWidth(column);
                const flexibleResponsiveColumn =
                  isResponsive && (column.fullWidth || column.width == null);

                return (
                  <col
                    key={field}
                    style={{
                      width: flexibleResponsiveColumn
                        ? "auto"
                        : column.fitContent
                          ? "fit-content"
                          : width,
                      minWidth: width,
                    }}
                  />
                );
              })}
            </colgroup>

            <TableHead>
              <If is={hasGroupedHeaders}>
                {headerRows.map((headerRow: HeaderCellDescriptor<T>[]) => (
                  <TableRow
                    key={headerRow
                      .map((cell) =>
                        cell.type === "group"
                          ? `group-${cell.group.key}`
                          : `column-${cell.column.field}`,
                      )
                      .join("|")}
                  >
                    <If
                      is={Boolean(
                        checkboxSelection &&
                        headerRows[0] &&
                        headerRow === headerRows[0],
                      )}
                    >
                      {renderSelectAllHeader(headerRowCount)}
                    </If>

                    {headerRow.map((cell) => {
                      if (cell.type === "column") {
                        return renderColumnHeaderCell(
                          cell.column,
                          cell.rowSpan,
                        );
                      }

                      return (
                        <TableHeaderCell
                          key={`${cell.group.key}-${cell.leafColumns[0].field}`}
                          colSpan={cell.colSpan}
                          dividerRight={shouldRenderHeaderDivider(
                            cell.leafColumns[cell.leafColumns.length - 1]
                              ?.field ?? "",
                          )}
                          style={{
                            textAlign: cell.group.align ?? "left",
                            ...getGroupHeaderStickyStyle(cell.leafColumns),
                            background: Surface.Default.Muted,
                          }}
                          title={cell.group.description}
                        >
                          {cell.group.headerName}
                        </TableHeaderCell>
                      );
                    })}
                  </TableRow>
                ))}
              </If>

              <If is={!hasGroupedHeaders}>
                <TableRow>
                  <If is={checkboxSelection}>{renderSelectAllHeader()}</If>

                  {renderedColumns.map((column) =>
                    renderColumnHeaderCell(column),
                  )}
                </TableRow>
              </If>
            </TableHead>

            <TableBody $striped={striped}>
              {loading && visibleRows.length === 0 ? (
                <TableRow>
                  <TableBodyCell colSpan={colSpan}>
                    <Flex align="center" justify="center">
                      <Spinner small />
                    </Flex>
                  </TableBodyCell>
                </TableRow>
              ) : visibleRows.length === 0 ? (
                <TableRow>
                  <TableBodyCell colSpan={colSpan}>
                    <Label muted>{emptyMessage}</Label>
                  </TableBodyCell>
                </TableRow>
              ) : (
                groupedBodyEntries.map((entry) => {
                  if (entry.type === "group") {
                    return (
                      <TableRow key={entry.key}>
                        <TableBodyCell
                          colSpan={colSpan}
                          style={{ background: Surface.Default.Muted }}
                        >
                          {renderGroupHeaderContent(entry)}
                        </TableBodyCell>
                      </TableRow>
                    );
                  }

                  const { row, key } = entry;
                  const isSelected = selectedKeySet.has(key);
                  const bodyCells =
                    hasBodySpans && bodyCellsByKey.has(key)
                      ? (bodyCellsByKey.get(key) ?? defaultBodyCells)
                      : defaultBodyCells;

                  return (
                    <TableRow key={key} selected={isSelected}>
                      <If is={checkboxSelection}>
                        <TableBodyCell.Select
                          selected={isSelected}
                          onChange={() => toggleRow(row)}
                          style={{
                            ...checkboxStickyStyle,
                            background: isSelected
                              ? Surface.Selected.Default
                              : checkboxStickyStyle.background,
                            borderRight: !lastLeftPinnedField
                              ? `1px solid ${Borders.Default.Default}`
                              : undefined,
                            zIndex: 2,
                          }}
                        />
                      </If>

                      {bodyCells.map(
                        ({ renderedColumn, colSpan, rowSpan, rawValue }) => {
                          const { field, textAlign, stickyStyle, column } =
                            renderedColumn;

                          if (isActionsColumn(column)) {
                            const actions = column
                              .getActions(row)
                              .filter(
                                (action) =>
                                  !resolveActionFlag(action.hidden, row),
                              );

                            return (
                              <TableBodyCell.Actions
                                key={field}
                                fitContent={column.fitContent ?? true}
                                colSpan={colSpan > 1 ? colSpan : undefined}
                                rowSpan={rowSpan > 1 ? rowSpan : undefined}
                                style={{
                                  textAlign,
                                  ...stickyStyle,
                                }}
                              >
                                {actions.map((action) => {
                                  const isDisabled = resolveActionFlag(
                                    action.disabled,
                                    row,
                                  );

                                  return (
                                    <TableBodyCell.Action
                                      key={`${field}-${action.key}`}
                                      onClick={() => action.onClick(row)}
                                      disabled={isDisabled}
                                      destructive={action.destructive}
                                      icon={action.icon}
                                    >
                                      {action.label}
                                    </TableBodyCell.Action>
                                  );
                                })}
                              </TableBodyCell.Actions>
                            );
                          }

                          const resolvedValue =
                            rawValue ?? getColumnRawValue(row, column);
                          const content = column.renderCell
                            ? column.renderCell(row, resolvedValue)
                            : resolvedValue;

                          return (
                            <TableBodyCell
                              key={field}
                              fitContent={column.fitContent}
                              overflow={column.overflow}
                              colSpan={colSpan > 1 ? colSpan : undefined}
                              rowSpan={rowSpan > 1 ? rowSpan : undefined}
                              style={{
                                textAlign,
                                ...stickyStyle,
                                background: isSelected
                                  ? Surface.Selected.Default
                                  : stickyStyle?.background,
                              }}
                            >
                              {content}
                            </TableBodyCell>
                          );
                        },
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>

            {showFooter ? (
              <TableFootFrame>
                <TableRow>
                  {checkboxSelection ? (
                    <TableFooterCell
                      style={checkboxStickyStyle}
                      aria-hidden="true"
                    />
                  ) : null}

                  {visibleColumns.map((column) => {
                    const field = getColumnId(column);
                    const aggregate = isRegularColumn(column)
                      ? getAggregateValue(column, filteredRows)
                      : null;

                    return (
                      <TableFooterCell
                        key={field}
                        style={{
                          textAlign: getTextAlign(column.align),
                          ...stickyStyles[field],
                        }}
                      >
                        {aggregate === null ||
                        aggregate === undefined ? null : (
                          <Label strong muted>
                            {aggregate}
                          </Label>
                        )}
                      </TableFooterCell>
                    );
                  })}
                </TableRow>
              </TableFootFrame>
            ) : null}
          </Table>
        </TableScroll>
      </TableFrame>

      <If is={paginated}>
        <TableSibling gap={Gap.m}>
          <Label muted>
            {totalRows === 0
              ? "0 results"
              : `${page * pageSize + 1}-${Math.min(
                  (page + 1) * pageSize,
                  totalRows,
                )} of ${totalRows}`}
          </Label>

          <Pagination
            page={page + 1}
            totalPages={totalPages}
            onChange={(nextPage) => setPage(nextPage - 1)}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            showPageSizeSelector
            pageSizeOptions={pageSizeOptions}
          />
        </TableSibling>
      </If>
    </TableContainer>
  );
}
