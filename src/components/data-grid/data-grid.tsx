import { Checkbox } from "components/checkbox";
import { IconMinor } from "components/icon";
import { InputText } from "components/input-field";
import { Flex } from "components/layout";
import { Button } from "components/molecules/button";
import { Pagination } from "components/pagination";
import {
  DirectionalIcon,
  TransformIconWrapper,
  VisuallyHidden,
} from "components/shared-styled-components";
import { Label } from "components/typography";
import { Borders, Surface } from "foundation/colors";
import { Gap } from "foundation/spacing";
import { toCssSize } from "helpers/css-helpers";
import { If } from "helpers/nothing";
import { is } from "helpers/safe-navigation";
import { downloadCsv, rowsToCsv } from "helpers/table-helpers";
import { Key, ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { Virtuoso, type VirtuosoHandle } from "react-virtuoso";

import type {
  GroupedBodyEntry,
  HeaderCellDescriptor,
  RenderedColumn,
} from "../table-core/dataTable.shared";
import {
  getColumnId,
  getDefaultGroupLabel,
  getResolvedColumnWidth,
  getTextAlign,
  isActionsColumn,
} from "../table-core/dataTable.shared";
import { DataTableAdvancedFilters } from "../table-core/DataTableAdvancedFilters";
import { getAggregateValue } from "../table-core/dataTableAggregation.shared";
import { DataTableColumnFilter as ColumnFilterControl } from "../table-core/DataTableColumnFilter";
import { upsertColumnFilter } from "../table-core/dataTableColumnFilters.shared";
import { DataTableColumnManager } from "../table-core/DataTableColumnManager";
import {
  getDataTableCellPadding,
  getDataTableHeaderDividerInset,
  getDataTableShellPadding,
} from "../table-core/dataTableSizing";
import { isRegularColumn } from "../table-core/dataTableState.shared";
import type { DataTableColumn } from "../table-core/types";
import { useDataTable } from "../table-core/useDataTable";
import {
  type ResolvedBodyCell,
  useDataTableBodySpans,
} from "../table-core/useDataTableBodySpans";
import { useDataTableColumnGrouping } from "../table-core/useDataTableColumnGrouping";
import { useDataTablePinnedStyles } from "../table-core/useDataTablePinnedStyles";
import { useDataTableRowGrouping } from "../table-core/useDataTableRowGrouping";
import {
  CHECKBOX_COLUMN_FIELD,
  createGridTemplateColumns,
  getGridBodyBackground,
  renderHeaderSortIcon,
  toGridSpan,
} from "./dataGrid.shared";
import {
  CellContent,
  ColumnResizeHandle,
  GridBody,
  GridContainer,
  GridFooter,
  GridFooterCell,
  GridFrame,
  GridHeader,
  GridRow,
  GridScroll,
  GridSibling,
  GridSurface,
  GroupToggleButton,
  HeaderCellFrame,
  HeaderSortButton,
  HeaderSortContent,
  VirtualizedBodyList,
} from "./dataGrid.styles";
import {
  DataGridDataRow,
  DataGridEmptyRow,
  DataGridGroupRow,
  VirtualizedDataGridGroupRow,
  VirtualizedDataGridRow,
} from "./DataGridRows";
import type { DataGridCssVariables, DataGridProps } from "./types";
import { useDataGridColumnResize } from "./useDataGridColumnResize";
import { useDataGridNavigation } from "./useDataGridNavigation";

export function DataGrid<T extends Record<string, unknown>>(
  props: DataGridProps<T>,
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
    minTableHeight = "",
    maxTableHeight = "max-content",
    striped = true,
    showCellBorders = false,
    manageColumns = false,
    rowGrouping: rawRowGrouping,
    cellSelection = false,
    resizableColumns = false,
    onColumnResize,
    exportable = false,
    exportFileName,
    onExport,
  } = props;

  const tableAreaRef = useRef<HTMLDivElement | null>(null);
  const virtuosoRef = useRef<VirtuosoHandle | null>(null);
  const isResponsive = layoutMode === "responsive";
  const gridCssVariables: DataGridCssVariables = useMemo(
    () => ({
      "--data-table-cell-padding": getDataTableCellPadding(size),
      "--data-table-header-divider-inset": getDataTableHeaderDividerInset(size),
      "--data-table-shell-padding": getDataTableShellPadding(size),
    }),
    [size],
  );
  const [bodyScrollElement, setBodyScrollElement] =
    useState<HTMLDivElement | null>(null);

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

  const totalColumnCount = visibleColumns.length + (checkboxSelection ? 1 : 0);

  const {
    columnWidths: resizedColumnWidths,
    startResize,
    resetColumnWidth,
  } = useDataGridColumnResize({
    enabled: resizableColumns,
    onColumnResize,
  });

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
    columnWidthMap,
  } = useDataTablePinnedStyles({
    visibleColumns,
    pinnedColumns,
    checkboxSelection,
    borderColor: Borders.Default.Default,
    resizedWidths: resizedColumnWidths,
  });

  const getResizeStartWidth = useCallback(
    (field: string, column: RenderedColumn<T>["column"]) => {
      const resized = resizedColumnWidths[field];
      if (resized !== undefined) {
        return resized;
      }

      const measured = columnWidthMap[field];
      if (measured !== undefined) {
        return measured;
      }

      const resolved = getResolvedColumnWidth(column);
      return typeof resolved === "number" ? resolved : 160;
    },
    [resizedColumnWidths, columnWidthMap],
  );

  const renderedColumns = useMemo<RenderedColumn<T>[]>(() => {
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
  const shouldVirtualizeBody = !hasBodySpans && groupedBodyEntries.length > 0;

  const defaultBodyCells = useMemo<ResolvedBodyCell<T>[]>(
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

  const gridTemplateColumns = useMemo(
    () =>
      createGridTemplateColumns(
        renderedColumns,
        isResponsive,
        checkboxSelection,
        checkboxColumnWidth,
        columnWidthMap,
        resizedColumnWidths,
      ),
    [
      renderedColumns,
      isResponsive,
      checkboxSelection,
      checkboxColumnWidth,
      columnWidthMap,
      resizedColumnWidths,
    ],
  );

  const showFooter = visibleColumns.some(
    (column) => isRegularColumn(column) && column.aggregate !== undefined,
  );

  const footerCells = useMemo(() => {
    if (!showFooter) {
      return null;
    }

    return (
      <>
        {checkboxSelection ? (
          <GridFooterCell
            key="footer-checkbox"
            style={{ gridColumn: toGridSpan(1) }}
            aria-hidden="true"
          />
        ) : null}
        {visibleColumns.map((column, index) => {
          const aggregate = isRegularColumn(column)
            ? getAggregateValue(column, filteredRows)
            : null;

          return (
            <GridFooterCell
              key={getColumnId(column)}
              role="gridcell"
              style={{
                gridColumn: toGridSpan(index + 1 + (checkboxSelection ? 1 : 0)),
                textAlign: getTextAlign(column.align),
              }}
            >
              {aggregate === null || aggregate === undefined ? null : (
                <Label strong muted>
                  {aggregate}
                </Label>
              )}
            </GridFooterCell>
          );
        })}
      </>
    );
  }, [checkboxSelection, filteredRows, showFooter, visibleColumns]);

  const gridWidth = isResponsive
    ? "100%"
    : toCssSize(tableWidth, "max-content");
  // The surface must span the full column width even in responsive mode:
  // sticky pinned cells are constrained to their row's box, so a surface
  // sized only to the container (100%) makes pinned columns stop sticking
  // and slide away once scroll passes the row's right edge.
  const gridMinWidth = toCssSize(minTableWidth, `${computedColumnWidth}px`);

  const getGroupHeaderStickyStyle = useCallback(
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
          zIndex: 5,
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
          zIndex: 5,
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

  const fieldBeforeFirstRightPinned = useMemo(() => {
    if (!firstRightPinnedField) {
      return null;
    }

    const firstRightPinnedIndex = renderedColumns.findIndex(
      ({ field }) => field === firstRightPinnedField,
    );

    if (firstRightPinnedIndex <= 0) {
      return null;
    }

    return renderedColumns[firstRightPinnedIndex - 1]?.field ?? null;
  }, [renderedColumns, firstRightPinnedField]);

  const lastVisibleField = renderedColumns[renderedColumns.length - 1]?.field;

  const shouldRenderBorderRight = useCallback(
    (field: string, colSpan = 1) => {
      if (
        !showCellBorders ||
        colSpan !== 1 ||
        field === fieldBeforeFirstRightPinned ||
        field === lastVisibleField
      ) {
        return false;
      }

      return true;
    },
    [showCellBorders, fieldBeforeFirstRightPinned, lastVisibleField],
  );

  const shouldRenderBodyBorderBottom = useCallback(
    (rowIndex: number, rowSpan = 1) => {
      if (!showCellBorders) {
        return false;
      }

      return rowIndex + rowSpan < groupedBodyEntries.length;
    },
    [showCellBorders, groupedBodyEntries.length],
  );

  const shouldRenderHeaderDivider = useCallback(
    (field: string) => {
      if (showCellBorders) {
        return false;
      }

      if (!field || field === lastVisibleField) {
        return false;
      }

      if (
        field === lastLeftPinnedField ||
        field === fieldBeforeFirstRightPinned
      ) {
        return false;
      }

      return true;
    },
    [
      showCellBorders,
      lastVisibleField,
      lastLeftPinnedField,
      fieldBeforeFirstRightPinned,
    ],
  );

  const renderGroupHeaderContent = useCallback(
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
          tabIndex={cellSelection ? -1 : undefined}
          aria-label={getDefaultGroupLabel(entry.value)}
          onClick={() => toggleGroup(entry.key)}
          style={{ paddingInlineStart: entry.depth * 16 }}
        >
          <TransformIconWrapper
            $rotate={!entry.collapsed}
            $angle={90}
            aria-hidden="true"
          >
            <DirectionalIcon>
              <IconMinor.ChevronRightSolid />
            </DirectionalIcon>
          </TransformIconWrapper>
          {content}
        </GroupToggleButton>
      );
    },
    [cellSelection, renderGroupHeader, toggleGroup],
  );

  const toggleRowSelection = useCallback(
    (rowKey: Key) => {
      const next = selectedKeys.includes(rowKey)
        ? selectedKeys.filter((selectedKey) => selectedKey !== rowKey)
        : [...selectedKeys, rowKey];

      setSelectedKeys(next);
    },
    [selectedKeys, setSelectedKeys],
  );

  const {
    activeCellKey,
    mergedContainerRef,
    getFocusableCellProps,
    actionTriggerRefs,
    totalGridRows,
  } = useDataGridNavigation({
    cellSelection,
    visibleRows,
    groupedBodyEntries,
    headerRowCount,
    totalColumnCount,
    checkboxSelection,
    selectedKeySet,
    hasBodySpans,
    bodyCellsByKey,
    defaultBodyCells,
    shouldVirtualizeBody,
    tableAreaRef,
    virtuosoRef,
    toggleGroup,
    toggleRowSelection,
  });

  const headerCells = useMemo(() => {
    const rows = Array.from(
      { length: headerRowCount },
      () => [] as ReactNode[],
    );

    const renderColumnFilter = (column: DataTableColumn<T>, field: string) => {
      if (!isRegularColumn(column) || !column.filterable) {
        return null;
      }

      return (
        <ColumnFilterControl
          field={field}
          label={
            typeof column.headerName === "string" ? column.headerName : field
          }
          operators={column.filterOperators}
          filter={columnFilters.find((filter) => filter.field === field)}
          onChange={(filter) =>
            setColumnFilters(upsertColumnFilter(columnFilters, filter))
          }
          onClear={() =>
            setColumnFilters(
              columnFilters.filter((filter) => filter.field !== field),
            )
          }
        />
      );
    };

    const pushHeaderCell = (rowIndex: number, node: ReactNode) => {
      rows[rowIndex]?.push(node);
    };

    if (checkboxSelection) {
      pushHeaderCell(
        0,
        <HeaderCellFrame
          key={CHECKBOX_COLUMN_FIELD}
          $sticky
          $showCellBorders={showCellBorders}
          $textAlign="center"
          $dividerRight={!showCellBorders && visibleColumns.length > 0}
          $borderBottom
          role="columnheader"
          aria-colindex={1}
          aria-rowindex={1}
          aria-rowspan={headerRowCount > 1 ? headerRowCount : undefined}
          aria-label="Select rows"
          style={{
            gridColumn: toGridSpan(1),
            gridRow: toGridSpan(1, headerRowCount),
            position: "sticky",
            left: 0,
            zIndex: 6,
            background: Surface.Default.Muted,
            borderRight:
              showCellBorders && !lastLeftPinnedField
                ? `1px solid ${Borders.Default.Default}`
                : undefined,
          }}
        >
          <Checkbox
            checked={selectAllState}
            onChange={toggleAllExpanded}
            indeterminate
            aria-label="Select all visible rows"
          />
        </HeaderCellFrame>,
      );
    }

    if (!hasGroupedHeaders) {
      renderedColumns.forEach((renderedColumn, columnIndex) => {
        const { field, sortable, currentSort, textAlign, stickyStyle, column } =
          renderedColumn;
        const start = columnIndex + 1 + (checkboxSelection ? 1 : 0);

        pushHeaderCell(
          0,
          <HeaderCellFrame
            key={field}
            $sticky={Boolean(stickyStyle)}
            $showCellBorders={showCellBorders}
            $textAlign={textAlign}
            $dividerRight={shouldRenderHeaderDivider(field)}
            $borderRight={shouldRenderBorderRight(field)}
            $borderBottom
            role="columnheader"
            aria-colindex={start}
            aria-rowindex={1}
            title={column.description}
            style={{
              gridColumn: toGridSpan(start),
              gridRow: toGridSpan(1),
              ...stickyStyle,
              background: Surface.Default.Muted,
              cursor: sortable ? "pointer" : undefined,
            }}
            onClick={sortable ? () => toggleSort(field, sortable) : undefined}
            aria-sort={
              sortable
                ? currentSort === "ASC"
                  ? "ascending"
                  : currentSort === "DESC"
                    ? "descending"
                    : "none"
                : undefined
            }
          >
            <Flex align="center" gap={Gap.xxxs} style={{ minWidth: 0 }}>
              {sortable ? (
                <HeaderSortButton>
                  <HeaderSortContent $textAlign={textAlign}>
                    <CellContent $textAlign={textAlign}>
                      {typeof column.headerName === "string" ? (
                        <Label strong muted>
                          {column.headerName}
                        </Label>
                      ) : (
                        (column.headerName ?? "")
                      )}
                    </CellContent>
                    {renderHeaderSortIcon(currentSort ?? "NONE")}
                  </HeaderSortContent>
                </HeaderSortButton>
              ) : typeof column.headerName === "string" ? (
                <CellContent $textAlign={textAlign}>
                  <Label strong muted>
                    {column.headerName}
                  </Label>
                </CellContent>
              ) : (
                <CellContent $textAlign={textAlign}>
                  {column.headerName ??
                    (isActionsColumn(column) ? (
                      <VisuallyHidden>Actions</VisuallyHidden>
                    ) : (
                      ""
                    ))}
                </CellContent>
              )}
              {renderColumnFilter(column, field)}
            </Flex>
            {resizableColumns ? (
              <ColumnResizeHandle
                role="separator"
                aria-orientation="vertical"
                aria-label={
                  typeof column.headerName === "string"
                    ? `Resize ${column.headerName} column`
                    : "Resize column"
                }
                onPointerDown={(event) =>
                  startResize(field, event, getResizeStartWidth(field, column))
                }
                onDoubleClick={() => resetColumnWidth(field)}
                onClick={(event) => event.stopPropagation()}
              />
            ) : null}
          </HeaderCellFrame>,
        );
      });

      return rows.map((rowCells, rowIndex) => (
        <GridRow key={`header-row-${rowIndex + 1}`} role="row">
          {rowCells}
        </GridRow>
      ));
    }

    headerRows.forEach((headerRow: HeaderCellDescriptor<T>[], rowIndex) => {
      let columnStart = checkboxSelection ? 2 : 1;

      headerRow.forEach((cell) => {
        if (cell.type === "column") {
          const {
            field,
            sortable,
            currentSort,
            textAlign,
            stickyStyle,
            column,
          } = cell.column;

          pushHeaderCell(
            rowIndex,
            <HeaderCellFrame
              key={`${field}-header`}
              $sticky={Boolean(stickyStyle)}
              $showCellBorders={showCellBorders}
              $textAlign={textAlign}
              $dividerRight={shouldRenderHeaderDivider(field)}
              $borderRight={shouldRenderBorderRight(field)}
              $borderBottom
              role="columnheader"
              aria-colindex={columnStart}
              aria-rowindex={rowIndex + 1}
              aria-rowspan={cell.rowSpan > 1 ? cell.rowSpan : undefined}
              title={column.description}
              style={{
                gridColumn: toGridSpan(columnStart),
                gridRow: toGridSpan(rowIndex + 1, cell.rowSpan),
                ...stickyStyle,
                background: Surface.Default.Muted,
                cursor: sortable ? "pointer" : undefined,
              }}
              onClick={sortable ? () => toggleSort(field, sortable) : undefined}
              aria-sort={
                sortable
                  ? currentSort === "ASC"
                    ? "ascending"
                    : currentSort === "DESC"
                      ? "descending"
                      : "none"
                  : undefined
              }
            >
              <Flex align="center" gap={Gap.xxxs} style={{ minWidth: 0 }}>
                {sortable ? (
                  <HeaderSortButton>
                    <HeaderSortContent $textAlign={textAlign}>
                      <CellContent $textAlign={textAlign}>
                        {typeof column.headerName === "string" ? (
                          <Label strong muted>
                            {column.headerName}
                          </Label>
                        ) : (
                          (column.headerName ?? "")
                        )}
                      </CellContent>
                      {renderHeaderSortIcon(currentSort ?? "NONE")}
                    </HeaderSortContent>
                  </HeaderSortButton>
                ) : typeof column.headerName === "string" ? (
                  <CellContent $textAlign={textAlign}>
                    <Label strong muted>
                      {column.headerName}
                    </Label>
                  </CellContent>
                ) : (
                  <CellContent $textAlign={textAlign}>
                    {column.headerName ??
                      (isActionsColumn(column) ? (
                        <VisuallyHidden>Actions</VisuallyHidden>
                      ) : (
                        ""
                      ))}
                  </CellContent>
                )}
                {renderColumnFilter(column, field)}
              </Flex>
              {resizableColumns ? (
                <ColumnResizeHandle
                  role="separator"
                  aria-orientation="vertical"
                  aria-label={
                    typeof column.headerName === "string"
                      ? `Resize ${column.headerName} column`
                      : "Resize column"
                  }
                  onPointerDown={(event) =>
                    startResize(
                      field,
                      event,
                      getResizeStartWidth(field, column),
                    )
                  }
                  onDoubleClick={() => resetColumnWidth(field)}
                  onClick={(event) => event.stopPropagation()}
                />
              ) : null}
            </HeaderCellFrame>,
          );

          columnStart += 1;
          return;
        }

        pushHeaderCell(
          rowIndex,
          <HeaderCellFrame
            key={`group-${cell.group.key}-${cell.leafColumns
              .map(({ field }) => field)
              .join("-")}`}
            $sticky={Boolean(getGroupHeaderStickyStyle(cell.leafColumns))}
            $showCellBorders={showCellBorders}
            $textAlign={cell.group.align ?? "left"}
            $dividerRight={shouldRenderHeaderDivider(
              cell.leafColumns[cell.leafColumns.length - 1]?.field ?? "",
            )}
            $borderRight={shouldRenderBorderRight(
              cell.leafColumns[cell.leafColumns.length - 1]?.field ?? "",
            )}
            $borderBottom
            role="columnheader"
            aria-colindex={columnStart}
            aria-rowindex={rowIndex + 1}
            aria-colspan={cell.colSpan > 1 ? cell.colSpan : undefined}
            title={cell.group.description}
            style={{
              gridColumn: toGridSpan(columnStart, cell.colSpan),
              gridRow: toGridSpan(rowIndex + 1),
              ...getGroupHeaderStickyStyle(cell.leafColumns),
              background: Surface.Default.Muted,
            }}
          >
            {typeof cell.group.headerName === "string" ? (
              <CellContent $textAlign={cell.group.align ?? "left"}>
                <Label strong muted>
                  {cell.group.headerName}
                </Label>
              </CellContent>
            ) : (
              <CellContent $textAlign={cell.group.align ?? "left"}>
                {cell.group.headerName}
              </CellContent>
            )}
          </HeaderCellFrame>,
        );

        columnStart += cell.colSpan;
      });
    });

    return rows.map((rowCells, rowIndex) => (
      <GridRow key={`header-row-${rowIndex + 1}`} role="row">
        {rowCells}
      </GridRow>
    ));
  }, [
    checkboxSelection,
    headerRowCount,
    lastLeftPinnedField,
    showCellBorders,
    selectAllState,
    toggleAllExpanded,
    hasGroupedHeaders,
    renderedColumns,
    toggleSort,
    headerRows,
    getGroupHeaderStickyStyle,
    shouldRenderBorderRight,
    shouldRenderHeaderDivider,
    visibleColumns.length,
    resizableColumns,
    startResize,
    getResizeStartWidth,
    resetColumnWidth,
    columnFilters,
    setColumnFilters,
  ]);

  const bodyRows = useMemo(() => {
    if (shouldVirtualizeBody) {
      return [];
    }

    if (visibleRows.length === 0) {
      return [
        <DataGridEmptyRow
          key="body-row-empty"
          emptyMessage={emptyMessage}
          loading={loading}
          headerRowCount={headerRowCount}
          totalColumnCount={totalColumnCount}
          showCellBorders={showCellBorders}
          hasBorderBottom={false}
          isFocused={activeCellKey === "empty"}
          getFocusableCellProps={getFocusableCellProps}
        />,
      ];
    }

    return groupedBodyEntries.map((entry, rowIndex) => {
      if (entry.type === "group") {
        return (
          <DataGridGroupRow
            key={`body-group-row-${entry.key}`}
            entry={entry}
            rowIndex={rowIndex}
            headerRowCount={headerRowCount}
            totalColumnCount={totalColumnCount}
            showCellBorders={showCellBorders}
            hasBorderBottom={shouldRenderBodyBorderBottom(rowIndex)}
            isFocused={activeCellKey === `group-row-${entry.key}`}
            renderGroupHeaderContent={renderGroupHeaderContent}
            getFocusableCellProps={getFocusableCellProps}
          />
        );
      }

      const isSelected = selectedKeySet.has(entry.key);
      const isStriped = getGridBodyBackground(striped, rowIndex);
      const resolvedBodyCells: ResolvedBodyCell<T>[] =
        hasBodySpans && bodyCellsByKey.has(entry.key)
          ? (bodyCellsByKey.get(entry.key) ?? defaultBodyCells)
          : defaultBodyCells;

      return (
        <DataGridDataRow
          key={`body-data-row-${entry.key}`}
          entry={entry}
          rowIndex={rowIndex}
          headerRowCount={headerRowCount}
          checkboxSelection={checkboxSelection}
          lastLeftPinnedField={lastLeftPinnedField}
          showCellBorders={showCellBorders}
          isSelected={isSelected}
          isStriped={isStriped}
          activeCellKey={activeCellKey}
          resolvedBodyCells={resolvedBodyCells}
          shouldRenderBorderRight={shouldRenderBorderRight}
          shouldRenderBorderBottom={shouldRenderBodyBorderBottom}
          getFocusableCellProps={getFocusableCellProps}
          toggleRowSelection={toggleRowSelection}
          getColumnRawValue={getColumnRawValue}
          cellSelection={cellSelection}
          actionTriggerRefs={actionTriggerRefs}
        />
      );
    });
  }, [
    shouldVirtualizeBody,
    visibleRows.length,
    totalColumnCount,
    emptyMessage,
    loading,
    groupedBodyEntries,
    showCellBorders,
    activeCellKey,
    renderGroupHeaderContent,
    selectedKeySet,
    striped,
    hasBodySpans,
    bodyCellsByKey,
    defaultBodyCells,
    checkboxSelection,
    lastLeftPinnedField,
    shouldRenderBorderRight,
    shouldRenderBodyBorderBottom,
    getFocusableCellProps,
    getColumnRawValue,
    headerRowCount,
    toggleRowSelection,
    cellSelection,
    actionTriggerRefs,
  ]);

  const renderVirtualizedBodyItem = useCallback(
    (index: number, entry?: GroupedBodyEntry<T>) => {
      if (!entry) {
        return null;
      }

      if (entry.type === "group") {
        return (
          <VirtualizedDataGridGroupRow
            entry={entry}
            itemIndex={index}
            headerRowCount={headerRowCount}
            totalColumnCount={totalColumnCount}
            gridTemplateColumns={gridTemplateColumns}
            showCellBorders={showCellBorders}
            hasBorderBottom={shouldRenderBodyBorderBottom(index)}
            isFocused={activeCellKey === `group-row-${entry.key}`}
            renderGroupHeaderContent={renderGroupHeaderContent}
            getFocusableCellProps={getFocusableCellProps}
          />
        );
      }

      const isSelected = selectedKeySet.has(entry.key);
      const isStriped = getGridBodyBackground(striped, index);
      const resolvedBodyCells: ResolvedBodyCell<T>[] =
        bodyCellsByKey.get(entry.key) ?? defaultBodyCells;

      return (
        <VirtualizedDataGridRow
          entry={entry}
          itemIndex={index}
          headerRowCount={headerRowCount}
          gridTemplateColumns={gridTemplateColumns}
          checkboxSelection={checkboxSelection}
          lastLeftPinnedField={lastLeftPinnedField}
          showCellBorders={showCellBorders}
          isSelected={isSelected}
          isStriped={isStriped}
          activeCellKey={activeCellKey}
          resolvedBodyCells={resolvedBodyCells}
          shouldRenderBorderRight={shouldRenderBorderRight}
          shouldRenderBorderBottom={shouldRenderBodyBorderBottom}
          getFocusableCellProps={getFocusableCellProps}
          toggleRowSelection={toggleRowSelection}
          getColumnRawValue={getColumnRawValue}
          cellSelection={cellSelection}
          actionTriggerRefs={actionTriggerRefs}
        />
      );
    },
    [
      headerRowCount,
      totalColumnCount,
      gridTemplateColumns,
      showCellBorders,
      shouldRenderBodyBorderBottom,
      activeCellKey,
      renderGroupHeaderContent,
      getFocusableCellProps,
      selectedKeySet,
      striped,
      bodyCellsByKey,
      defaultBodyCells,
      checkboxSelection,
      lastLeftPinnedField,
      shouldRenderBorderRight,
      toggleRowSelection,
      getColumnRawValue,
      cellSelection,
      actionTriggerRefs,
    ],
  );

  const getVirtualizedItemKey = useCallback(
    (index: number, entry?: GroupedBodyEntry<T>) =>
      entry ? `${entry.type}-${String(entry.key)}` : index,
    [],
  );

  const virtualizedBodyContent = useMemo(() => {
    if (!shouldVirtualizeBody || !bodyScrollElement) {
      return null;
    }

    return (
      <Virtuoso<GroupedBodyEntry<T>>
        ref={virtuosoRef}
        customScrollParent={bodyScrollElement}
        data={groupedBodyEntries}
        computeItemKey={getVirtualizedItemKey}
        defaultItemHeight={48}
        initialItemCount={Math.min(groupedBodyEntries.length, 20)}
        overscan={320}
        components={{
          List: VirtualizedBodyList,
        }}
        itemContent={renderVirtualizedBodyItem}
      />
    );
  }, [
    shouldVirtualizeBody,
    bodyScrollElement,
    groupedBodyEntries,
    getVirtualizedItemKey,
    renderVirtualizedBodyItem,
  ]);

  const handleBodyScrollRef = useCallback((node: HTMLDivElement | null) => {
    setBodyScrollElement((currentNode) =>
      currentNode === node ? currentNode : node,
    );
  }, []);

  const handleExport = useCallback(() => {
    const exportColumns = visibleColumns
      .filter((column) => !isActionsColumn(column))
      .map((column) => ({
        field: getColumnId(column),
        header:
          typeof column.headerName === "string"
            ? column.headerName
            : getColumnId(column),
        value: column.exportValue
          ? (row: T) => column.exportValue?.(row)
          : undefined,
      }));

    const csv = rowsToCsv(visibleRows, exportColumns);

    if (onExport) {
      onExport(csv, visibleRows);
      return;
    }

    downloadCsv(csv, exportFileName ?? "export.csv");
  }, [visibleColumns, visibleRows, onExport, exportFileName]);

  return (
    <GridContainer ref={mergedContainerRef} style={gridCssVariables}>
      <If is={searchable || manageColumns || exportable}>
        <GridSibling gap={Gap.m}>
          <Flex align="center" gap={Gap.xs}>
            <If is={searchable}>
              <InputText
                value={search}
                onChange={setSearch}
                placeholder={searchPlaceholder}
              />
            </If>
          </Flex>

          <Flex align="center" gap={Gap.xs}>
            <If is={is(searchable && searchableColumns?.length > 0)}>
              <DataTableAdvancedFilters
                searchableColumns={searchableColumns}
                filters={advancedFilters}
                onChange={setAdvancedFilters}
                searchDebounce={searchDebounce}
              />
            </If>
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
            <If is={exportable}>
              <Button
                small
                outline
                IconPrefix={IconMinor.ArrowDownToLine}
                onClick={handleExport}
              >
                Export
              </Button>
            </If>
          </Flex>
        </GridSibling>
      </If>

      <GridFrame
        $borderTop={searchable || manageColumns || exportable}
        $borderBottom={paginated}
        role="grid"
        aria-label="Data grid"
        aria-colcount={totalColumnCount}
        aria-rowcount={totalGridRows}
        aria-readonly="true"
        aria-multiselectable={checkboxSelection || undefined}
      >
        <GridScroll
          ref={handleBodyScrollRef}
          $minHeight={toCssSize(minTableHeight)}
          $maxHeight={toCssSize(maxTableHeight)}
        >
          <GridSurface
            $width={gridWidth}
            $minWidth={gridMinWidth}
            style={gridCssVariables}
          >
            <GridHeader
              $templateColumns={gridTemplateColumns}
              $rowCount={headerRowCount}
              role="rowgroup"
            >
              {headerCells}
            </GridHeader>

            {virtualizedBodyContent ? (
              virtualizedBodyContent
            ) : (
              <GridBody
                $templateColumns={gridTemplateColumns}
                $rowCount={Math.max(groupedBodyEntries.length, 1)}
                role="rowgroup"
                tabIndex={0}
              >
                {bodyRows}
              </GridBody>
            )}

            {showFooter ? (
              <GridFooter
                $templateColumns={gridTemplateColumns}
                role="rowgroup"
                data-slot="data-grid-footer"
              >
                {footerCells}
              </GridFooter>
            ) : null}
          </GridSurface>
        </GridScroll>
      </GridFrame>

      <If is={paginated}>
        <GridSibling gap={Gap.m}>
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
        </GridSibling>
      </If>
    </GridContainer>
  );
}
