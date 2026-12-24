import {
  compareValues,
  getNextSortDirection,
  paginateRows,
} from "helpers/table-helpers";
import useDebounce from "hooks/useDebounce";
import { useCallback, useMemo, useState } from "react";

import { getColumnId, isActionsColumn } from "./dataTable.shared";
import {
  isAdvancedFilterComplete,
  isAdvancedFilterValueRequired,
  matchesAdvancedFilterValue,
  normalizeAdvancedFilterValue,
} from "./dataTableAdvancedFilters.shared";
import {
  isColumnFilterValueRequired,
  matchesColumnFilter,
} from "./dataTableColumnFilters.shared";
import {
  buildDefaultOrder,
  buildDefaultPinnedColumns,
  buildDefaultVisibility,
  EMPTY_PINNED_COLUMNS,
  getColumnRawValue,
  getRowKeyValue,
  isRegularColumn,
  normalizePinnedColumns,
  normalizeSearchValue,
  normalizeServerFilters,
  readStoredState,
} from "./dataTableState.shared";
import {
  readDataTableUrlState,
  useDataTableUrlSync,
} from "./dataTableUrlState";
import {
  DataTableAdvancedFilter,
  DataTableColumn,
  DataTableColumnFilter,
  DataTableColumnVisibility,
  DataTableGetRowsParams,
  DataTablePin,
  DataTablePinnedColumns,
  DataTableRegularColumn,
  SortDirection,
  UseDataTableProps,
  UseDataTableResult,
} from "./types";
import { useDataTableDataSource } from "./useDataTableDataSource";
import { useDataTablePersistence } from "./useDataTablePersistence";
import { useDataTableSelection } from "./useDataTableSelection";

export function useDataTable<T extends Record<string, unknown>>(
  props: UseDataTableProps<T>,
): UseDataTableResult<T> {
  const {
    rows = [],
    columns,
    showActionColumns = true,
    rowKey,
    paginated = false,
    defaultPageSize = 10,
    pageSizeOptions = [5, 10, 25, 50],
    dataSource,
    dataSourceCache: providedDataSourceCache,
    dataSourceCacheTtl,
    searchable = false,
    searchDebounce = 250,
    checkboxSelection = false,
    selectedRows,
    onSelectedRowsChange,
    sortField: controlledSortField,
    sortDirection: controlledSortDirection,
    onSortChange,

    columnVisibility: controlledColumnVisibility,
    defaultColumnVisibility,
    onColumnVisibilityChange,

    columnOrder: controlledColumnOrder,
    defaultColumnOrder,
    onColumnOrderChange,

    pinnedColumns: controlledPinnedColumns,
    defaultPinnedColumns,
    onPinnedColumnsChange,

    columnFilters: controlledColumnFilters,
    defaultColumnFilters,
    onColumnFiltersChange,
  } = props;
  const isServerData = Boolean(dataSource);
  const urlState = useMemo(
    () => (props.urlStateKey ? readDataTableUrlState(props.urlStateKey) : {}),
    [props.urlStateKey],
  );

  const enabledColumns = useMemo(
    () =>
      showActionColumns
        ? columns
        : columns.filter((column) => !isActionsColumn(column)),
    [columns, showActionColumns],
  );

  const columnManagementEnabled =
    props.manageColumns ||
    controlledColumnVisibility !== undefined ||
    defaultColumnVisibility !== undefined ||
    onColumnVisibilityChange !== undefined ||
    controlledColumnOrder !== undefined ||
    defaultColumnOrder !== undefined ||
    onColumnOrderChange !== undefined ||
    controlledPinnedColumns !== undefined ||
    defaultPinnedColumns !== undefined ||
    onPinnedColumnsChange !== undefined ||
    Boolean(props.storageKey) ||
    Boolean(props.urlStateKey);

  const storedState = useMemo(
    () => (columnManagementEnabled ? readStoredState(props.storageKey) : null),
    [columnManagementEnabled, props.storageKey],
  );

  const urlColumnVisibility = useMemo(
    () =>
      urlState.visibleColumns
        ? Object.fromEntries(
            enabledColumns.map((column) => [
              getColumnId(column),
              urlState.visibleColumns?.includes(getColumnId(column)) ?? true,
            ]),
          )
        : undefined,
    [enabledColumns, urlState.visibleColumns],
  );

  const defaultVisibilityState = useMemo(
    () =>
      buildDefaultVisibility(
        enabledColumns,
        urlColumnVisibility ??
          storedState?.columnVisibility ??
          defaultColumnVisibility,
      ),
    [enabledColumns, defaultColumnVisibility, storedState, urlColumnVisibility],
  );

  const defaultOrderState = useMemo(
    () =>
      buildDefaultOrder(
        enabledColumns,
        urlState.columnOrder ?? storedState?.columnOrder ?? defaultColumnOrder,
      ),
    [enabledColumns, defaultColumnOrder, storedState, urlState.columnOrder],
  );

  const defaultColumnOrderState = useMemo(
    () => enabledColumns.map(getColumnId),
    [enabledColumns],
  );

  const defaultPinnedState = useMemo(() => {
    if (!columnManagementEnabled) {
      return EMPTY_PINNED_COLUMNS;
    }

    return buildDefaultPinnedColumns(
      enabledColumns,
      defaultOrderState,
      urlState.pinnedColumns ??
        storedState?.pinnedColumns ??
        defaultPinnedColumns,
    );
  }, [
    columnManagementEnabled,
    enabledColumns,
    defaultOrderState,
    defaultPinnedColumns,
    storedState,
    urlState.pinnedColumns,
  ]);

  const [search, setSearch] = useState(urlState.search ?? "");
  const debouncedSearch = useDebounce(search, searchDebounce);
  const [advancedFilters, setAdvancedFilters] = useState<
    DataTableAdvancedFilter[]
  >(urlState.advancedFilters ?? []);
  const [internalColumnFilters, setInternalColumnFilters] = useState<
    DataTableColumnFilter[]
  >(defaultColumnFilters ?? urlState.columnFilters ?? []);
  const isSearchPending = isServerData && search !== debouncedSearch;

  const columnFilters = controlledColumnFilters ?? internalColumnFilters;

  const setColumnFilters = (next: DataTableColumnFilter[]) => {
    if (controlledColumnFilters === undefined) {
      setInternalColumnFilters(next);
    }

    onColumnFiltersChange?.(next);
  };

  const clearColumnFilters = () => setColumnFilters([]);

  const [internalSortField, setInternalSortField] = useState<string | null>(
    urlState.sortField ?? null,
  );
  const [internalSortDirection, setInternalSortDirection] =
    useState<SortDirection>(urlState.sortDirection ?? "NONE");
  const [page, setPageState] = useState(urlState.page ?? 0);
  const [pageSize, setPageSizeState] = useState(
    urlState.pageSize ?? defaultPageSize,
  );

  const [internalColumnVisibility, setInternalColumnVisibility] = useState(
    () => defaultVisibilityState,
  );
  const [internalColumnOrder, setInternalColumnOrder] = useState(
    () => defaultOrderState,
  );
  const [internalPinnedColumns, setInternalPinnedColumns] = useState(
    () => defaultPinnedState,
  );

  const sortField =
    controlledSortField !== undefined ? controlledSortField : internalSortField;
  const sortDirection = controlledSortDirection ?? internalSortDirection;

  const columnVisibility = columnManagementEnabled
    ? (controlledColumnVisibility ?? internalColumnVisibility)
    : defaultVisibilityState;

  const columnOrder = columnManagementEnabled
    ? (controlledColumnOrder ?? internalColumnOrder)
    : defaultColumnOrderState;

  const pinnedColumns = columnManagementEnabled
    ? (controlledPinnedColumns ?? internalPinnedColumns)
    : EMPTY_PINNED_COLUMNS;

  const columnById = useMemo(
    () =>
      new Map(enabledColumns.map((column) => [getColumnId(column), column])),
    [enabledColumns],
  );

  useDataTablePersistence(
    props.storageKey,
    columnManagementEnabled,
    columnVisibility,
    columnOrder,
    pinnedColumns,
  );

  const setSort = (nextField: string | null, nextDirection: SortDirection) => {
    if (controlledSortField === undefined) {
      setInternalSortField(nextField);
    }
    if (controlledSortDirection === undefined) {
      setInternalSortDirection(nextDirection);
    }
    onSortChange?.(nextField, nextDirection);
  };

  const setPage = (nextPage: number) => {
    if (isServerData) {
      setLoading(true);
    }

    setPageState(Math.max(0, nextPage));
  };

  const setSearchValue = (value: string) => {
    if (isServerData) {
      setLoading(true);
    }

    setSearch(value);
    setPageState(0);
  };

  const setAdvancedFiltersValue = (filters: DataTableAdvancedFilter[]) => {
    if (isServerData) {
      setLoading(true);
    }

    setAdvancedFilters(filters);
    setPageState(0);
  };

  const setPageSize = (nextPageSize: number) => {
    if (isServerData) {
      setLoading(true);
    }

    setPageSizeState(nextPageSize);
    setPageState(0);
  };

  const setColumnVisibility = (nextVisibility: DataTableColumnVisibility) => {
    if (controlledColumnVisibility === undefined) {
      setInternalColumnVisibility(nextVisibility);
    }

    onColumnVisibilityChange?.(nextVisibility);
  };

  const toggleColumnVisibility = (field: string) => {
    const column = columnById.get(field);

    if (!column || column.hideable === false) {
      return;
    }

    setColumnVisibility({
      ...columnVisibility,
      [field]: !(columnVisibility[field] ?? true),
    });
  };

  const resetColumnVisibility = () => {
    setColumnVisibility(defaultVisibilityState);
  };

  const setColumnOrder = (nextOrder: string[]) => {
    const normalizedOrder = buildDefaultOrder(enabledColumns, nextOrder);

    if (controlledColumnOrder === undefined) {
      setInternalColumnOrder(normalizedOrder);
    }

    onColumnOrderChange?.(normalizedOrder);
  };

  const reorderColumn = (field: string, toIndex: number) => {
    const column = columnById.get(field);

    if (!column || column.reorderable === false) {
      return;
    }

    const currentIndex = columnOrder.indexOf(field);

    if (currentIndex === -1) {
      return;
    }

    const nextOrder = [...columnOrder];
    nextOrder.splice(currentIndex, 1);
    nextOrder.splice(
      Math.max(0, Math.min(toIndex, nextOrder.length)),
      0,
      field,
    );

    setColumnOrder(nextOrder);
  };

  const resetColumnOrder = () => {
    setColumnOrder(defaultOrderState);
  };

  const setPinnedColumns = (nextPinned: DataTablePinnedColumns) => {
    const normalized = normalizePinnedColumns(columnOrder, nextPinned);

    if (controlledPinnedColumns === undefined) {
      setInternalPinnedColumns(normalized);
    }

    onPinnedColumnsChange?.(normalized);
  };

  const pinColumn = (field: string, pin: DataTablePin | null) => {
    const column = columnById.get(field);

    if (!column || column.pinnable === false) {
      return;
    }

    const left = pinnedColumns.left.filter((id) => id !== field);
    const right = pinnedColumns.right.filter((id) => id !== field);

    if (pin === "left") {
      setPinnedColumns({
        left: [...left, field],
        right,
      });
      return;
    }

    if (pin === "right") {
      setPinnedColumns({
        left,
        right: [...right, field],
      });
      return;
    }

    setPinnedColumns({ left, right });
  };

  const resetPinnedColumns = () => {
    setPinnedColumns(defaultPinnedState);
  };

  const orderedColumns = useMemo(() => {
    if (!columnManagementEnabled) {
      return enabledColumns;
    }

    const ordered = columnOrder
      .map((field) => columnById.get(field))
      .filter(Boolean) as DataTableColumn<T>[];

    // The internal order state is captured at mount: columns enabled later
    // (e.g. toggled on via showActionColumns, or added to the columns prop)
    // are missing from it and would never appear. Append them in enabled
    // order, mirroring buildDefaultOrder. An explicitly controlled order
    // is authoritative and left untouched.
    if (controlledColumnOrder !== undefined) {
      return ordered;
    }

    const orderedFields = new Set(ordered.map(getColumnId));
    const missing = enabledColumns.filter(
      (column) => !orderedFields.has(getColumnId(column)),
    );

    return missing.length > 0 ? [...ordered, ...missing] : ordered;
  }, [
    columnManagementEnabled,
    enabledColumns,
    columnOrder,
    columnById,
    controlledColumnOrder,
  ]);

  const visibleColumns = useMemo(() => {
    if (!columnManagementEnabled) {
      return enabledColumns;
    }

    const leftPinnedSet = new Set(pinnedColumns.left);
    const rightPinnedSet = new Set(pinnedColumns.right);

    const nextVisibleColumns = orderedColumns.filter(
      (column) => columnVisibility[getColumnId(column)] !== false,
    );

    const leftPinned = nextVisibleColumns.filter((column) =>
      leftPinnedSet.has(getColumnId(column)),
    );

    const rightPinned = nextVisibleColumns.filter((column) =>
      rightPinnedSet.has(getColumnId(column)),
    );

    const center = nextVisibleColumns.filter((column) => {
      const field = getColumnId(column);

      return !leftPinnedSet.has(field) && !rightPinnedSet.has(field);
    });

    return [...leftPinned, ...center, ...rightPinned];
  }, [
    columnManagementEnabled,
    enabledColumns,
    orderedColumns,
    columnVisibility,
    pinnedColumns,
  ]);

  const searchableColumns = useMemo(
    () =>
      searchable
        ? visibleColumns.filter(
            (column): column is DataTableRegularColumn<T> =>
              isRegularColumn(column) && column.searchable !== false,
          )
        : [],
    [visibleColumns, searchable],
  );

  const searchableFieldSet = useMemo(
    () => new Set(searchableColumns.map(getColumnId)),
    [searchableColumns],
  );

  const activeAdvancedFilters = useMemo(
    () =>
      advancedFilters.filter((filter) =>
        isAdvancedFilterComplete(filter, searchableFieldSet),
      ),
    [advancedFilters, searchableFieldSet],
  );

  const serverFilters = useMemo(
    () => normalizeServerFilters(activeAdvancedFilters),
    [activeAdvancedFilters],
  );

  const searchableRows = useMemo(() => {
    if (isServerData || !searchable || searchableColumns.length === 0) {
      return null;
    }

    return rows.map((row) => ({
      row,
      searchText: searchableColumns
        .map((column) => normalizeSearchValue(getColumnRawValue(row, column)))
        .filter(Boolean)
        .join(" "),
    }));
  }, [isServerData, rows, searchable, searchableColumns]);

  const searchableColumnById = useMemo(
    () =>
      new Map(searchableColumns.map((column) => [getColumnId(column), column])),
    [searchableColumns],
  );

  const searchableRowMap = useMemo(
    () =>
      searchableRows
        ? new Map(
            searchableRows.map(({ row, searchText }) => [row, searchText]),
          )
        : null,
    [searchableRows],
  );

  const compiledAdvancedFilters = useMemo(
    () =>
      activeAdvancedFilters
        .map((filter) => {
          const column = searchableColumnById.get(filter.field);

          if (!column) {
            return null;
          }

          return {
            ...filter,
            column,
            normalizedQuery: isAdvancedFilterValueRequired(filter.operator)
              ? normalizeAdvancedFilterValue(filter.value)
              : "",
          };
        })
        .filter(Boolean) as Array<
        DataTableAdvancedFilter & {
          column: DataTableRegularColumn<T>;
          normalizedQuery: string;
        }
      >,
    [activeAdvancedFilters, searchableColumnById],
  );

  const columnFilterById = useMemo(
    () =>
      new Map(enabledColumns.map((column) => [getColumnId(column), column])),
    [enabledColumns],
  );

  const activeColumnFilters = useMemo(() => {
    return columnFilters
      .map((filter) => {
        const column = columnFilterById.get(filter.field);

        if (
          !column ||
          !isRegularColumn(column) ||
          (isColumnFilterValueRequired(filter.operator) &&
            filter.value.trim() === "")
        ) {
          return null;
        }

        return { ...filter, column };
      })
      .filter(Boolean) as Array<
      DataTableColumnFilter & { column: DataTableRegularColumn<T> }
    >;
  }, [columnFilters, columnFilterById]);

  const serverQuery = useMemo<DataTableGetRowsParams>(
    () => ({
      paginated,
      page,
      pageSize,
      sortField,
      sortDirection,
      search: debouncedSearch.trim(),
      filters: serverFilters,
      columnFilters: activeColumnFilters.map(({ field, operator, value }) => ({
        field,
        operator,
        value,
      })),
    }),
    [
      paginated,
      page,
      pageSize,
      sortField,
      sortDirection,
      debouncedSearch,
      serverFilters,
      activeColumnFilters,
    ],
  );

  const {
    sourceRows,
    serverTotalRows,
    loading: resolvedLoading,
    setLoading,
  } = useDataTableDataSource({
    rows,
    dataSource,
    serverQuery,
    isSearchPending,
    providedDataSourceCache,
    dataSourceCacheTtl,
  });

  const { selectedKeys, selectedKeySet, setSelectedKeys } =
    useDataTableSelection({
      selectedRows,
      onSelectedRowsChange,
      rowKey,
      sourceRows,
    });

  const filteredRows = useMemo(() => {
    if (isServerData) {
      return sourceRows;
    }

    const hasQuery = searchable && debouncedSearch.trim().length > 0;
    const hasAdvancedFilters = compiledAdvancedFilters.length > 0;
    const hasColumnFilters = activeColumnFilters.length > 0;

    if (!hasQuery && !hasAdvancedFilters && !hasColumnFilters) {
      return rows;
    }

    if (hasQuery && !searchableRowMap) {
      return [];
    }

    const query = debouncedSearch.trim().toLowerCase();

    return rows.filter((row) => {
      if (hasQuery) {
        const searchText = searchableRowMap?.get(row);

        if (!searchText?.includes(query)) {
          return false;
        }
      }

      if (
        hasColumnFilters &&
        !activeColumnFilters.every((filter) =>
          matchesColumnFilter(getColumnRawValue(row, filter.column), filter),
        )
      ) {
        return false;
      }

      if (!hasAdvancedFilters) {
        return true;
      }

      return compiledAdvancedFilters.reduce<boolean>(
        (matches, filter, index) => {
          const rawValue = getColumnRawValue(row, filter.column);
          const normalizedValue = normalizeAdvancedFilterValue(rawValue);
          const nextMatch = matchesAdvancedFilterValue(
            normalizedValue,
            filter.operator,
            filter.normalizedQuery,
          );

          if (index === 0) {
            return nextMatch;
          }

          return filter.connector === "or"
            ? matches || nextMatch
            : matches && nextMatch;
        },
        true,
      );
    });
  }, [
    isServerData,
    sourceRows,
    rows,
    searchable,
    debouncedSearch,
    searchableRowMap,
    compiledAdvancedFilters,
    activeColumnFilters,
  ]);

  const sortedRows = useMemo(() => {
    if (isServerData) {
      return filteredRows;
    }

    if (!sortField || sortDirection === "NONE") {
      return filteredRows;
    }

    const column = columnById.get(sortField);

    if (!column || isActionsColumn(column)) {
      return filteredRows;
    }

    const nextRows = [...filteredRows].sort((rowA, rowB) => {
      const a = column.sortValueGetter
        ? column.sortValueGetter(rowA)
        : getColumnRawValue(rowA, column);

      const b = column.sortValueGetter
        ? column.sortValueGetter(rowB)
        : getColumnRawValue(rowB, column);

      return compareValues(a, b);
    });

    return sortDirection === "DESC" ? nextRows.reverse() : nextRows;
  }, [filteredRows, columnById, isServerData, sortField, sortDirection]);

  const pagination = useMemo(() => {
    if (isServerData) {
      return {
        rows: sortedRows,
        pageIndex: page,
        pageCount:
          paginated && pageSize > 0
            ? Math.max(1, Math.ceil(serverTotalRows / pageSize))
            : 1,
      };
    }

    if (!paginated) {
      return {
        rows: sortedRows,
        pageIndex: 0,
        pageCount: 1,
      };
    }

    return paginateRows(sortedRows, page, pageSize);
  }, [isServerData, sortedRows, paginated, page, pageSize, serverTotalRows]);

  const visibleRows = pagination.rows;
  const safePage = pagination.pageIndex;

  useDataTableUrlSync(props.urlStateKey, {
    search,
    advancedFilters,
    columnFilters,
    sortField,
    sortDirection,
    page: safePage,
    pageSize,
    visibleColumns: enabledColumns
      .filter((column) => columnVisibility[getColumnId(column)] !== false)
      .map(getColumnId),
    columnOrder,
    pinnedColumns,
  });
  const totalRows = isServerData ? serverTotalRows : sortedRows.length;
  const totalPages = pagination.pageCount;

  const visibleKeys = useMemo(
    () => visibleRows.map((row) => getRowKeyValue(row, rowKey)),
    [visibleRows, rowKey],
  );
  const visibleKeySet = useMemo(() => new Set(visibleKeys), [visibleKeys]);

  const allVisibleSelected =
    checkboxSelection &&
    visibleKeys.length > 0 &&
    visibleKeys.every((key) => selectedKeySet.has(key));

  const someVisibleSelected =
    checkboxSelection &&
    visibleKeys.some((key) => selectedKeySet.has(key)) &&
    !allVisibleSelected;

  const toggleSort = (field: string, sortable?: boolean) => {
    if (!sortable) {
      return;
    }

    if (sortField !== field) {
      if (isServerData) {
        setLoading(true);
        setPageState(0);
      }
      setSort(field, "ASC");
      return;
    }

    const nextDirection = getNextSortDirection(sortDirection);

    if (isServerData) {
      setLoading(true);
      setPageState(0);
    }
    setSort(nextDirection === "NONE" ? null : field, nextDirection);
  };

  const toggleRow = (row: T) => {
    if (!checkboxSelection) {
      return;
    }

    const key = getRowKeyValue(row, rowKey);
    const exists = selectedKeySet.has(key);

    const nextKeys = exists
      ? selectedKeys.filter((k) => k !== key)
      : [...selectedKeys, key];

    setSelectedKeys(nextKeys);
  };

  const toggleAllVisible = () => {
    if (!checkboxSelection) {
      return;
    }

    if (allVisibleSelected) {
      const nextKeys = selectedKeys.filter((key) => !visibleKeySet.has(key));
      setSelectedKeys(nextKeys);
      return;
    }

    const nextKeys = Array.from(new Set([...selectedKeys, ...visibleKeys]));
    setSelectedKeys(nextKeys);
  };

  const getRowKey = useCallback(
    (row: T) => getRowKeyValue(row, rowKey),
    [rowKey],
  );

  const getRegularColumnRawValue = useCallback(
    (row: T, column: DataTableRegularColumn<T>) =>
      getColumnRawValue(row, column),
    [],
  );

  return {
    search,
    setSearch: setSearchValue,
    advancedFilters,
    setAdvancedFilters: setAdvancedFiltersValue,
    columnFilters,
    setColumnFilters,
    clearColumnFilters,
    searchableColumns,

    sortField,
    sortDirection,
    toggleSort,

    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    pageSizeOptions,
    paginated,
    totalRows,
    totalPages,
    loading: resolvedLoading,
    isServerData,

    visibleRows,
    filteredRows: sortedRows,
    visibleColumns,

    selectedKeys,
    selectedKeySet,
    setSelectedKeys,
    allVisibleSelected,
    someVisibleSelected,
    toggleRow,
    toggleAllVisible,

    columnVisibility,
    setColumnVisibility,
    toggleColumnVisibility,
    resetColumnVisibility,

    columnOrder,
    setColumnOrder,
    reorderColumn,
    resetColumnOrder,

    pinnedColumns,
    setPinnedColumns,
    pinColumn,
    resetPinnedColumns,

    getRowKey,
    getColumnRawValue: getRegularColumnRawValue,
  };
}
