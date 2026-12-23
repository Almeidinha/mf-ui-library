import React, { ComponentType, ReactNode } from "react";

export type SortDirection = "ASC" | "DESC" | "NONE";

export type DataTableAlign = "left" | "center" | "right";
export type DataTablePin = "left" | "right";
export type DataTableCellOverflow = "ellipsis" | "wrap" | "visible";
export type DataTableGroupValue = string | number | boolean | null | undefined;
export type DataTableSpanArgs<T extends Record<string, unknown>> = {
  row: T;
  rowIndex: number;
  rows: T[];
  value: ReactNode;
};

export type DataTableSpanValue<T extends Record<string, unknown>> =
  | number
  | ((args: DataTableSpanArgs<T>) => number | null | undefined);

export type DataTableRowKey<T> = keyof T | ((row: T) => React.Key);

export type DataTableColumnManagerMode = "portal" | "inline";

export type DataTableLayoutMode = "responsive" | "fixed";
export type DataTableSize = "small" | "medium" | "large";

export type DataTableAction<T extends Record<string, unknown>> = {
  key: string;
  label: ReactNode;
  onClick: (row: T) => void;

  disabled?: boolean | ((row: T) => boolean);
  hidden?: boolean | ((row: T) => boolean);
  destructive?: boolean;
  icon?: ComponentType;
};

type DataTableBaseColumn<T extends Record<string, unknown>> = {
  field: keyof T | string;
  headerName: ReactNode;
  description?: string;

  width?: number | string;
  fullWidth?: boolean;
  overflow?: DataTableCellOverflow;
  fitContent?: boolean;
  align?: DataTableAlign;

  sortable?: boolean;
  searchable?: boolean;

  hideable?: boolean;
  pinnable?: boolean;
  reorderable?: boolean;

  valueGetter?: (value: unknown, row: T) => ReactNode;
  renderCell?: (row: T, value: ReactNode) => ReactNode;
  /** Resolves the raw value used by CSV export. Defaults to `row[field]`. */
  exportValue?: (row: T) => unknown;
  colSpan?: DataTableSpanValue<T>;
  rowSpan?: DataTableSpanValue<T>;
  sortValueGetter?: (row: T) => string | number | null | undefined;
};

export type DataTableAggregate<T extends Record<string, unknown>> =
  | "sum"
  | "avg"
  | "min"
  | "max"
  | "count"
  | ((rows: T[]) => ReactNode);

export type DataTableRegularColumn<T extends Record<string, unknown>> =
  DataTableBaseColumn<T> & {
    type?: "text" | "number";
    /** Renders an aggregate of the filtered rows in the table footer. */
    aggregate?: DataTableAggregate<T>;
    /** Enables the header filter popover for this column. */
    filterable?: boolean;
    /** Restricts the operators offered in the filter popover. */
    filterOperators?: DataTableColumnFilterOperator[];
  };

export type DataTableActionsColumn<T extends Record<string, unknown>> = {
  field: string;
  headerName?: ReactNode;
  description?: string;

  type: "actions";
  width?: number | string;
  fullWidth?: boolean;
  overflow?: DataTableCellOverflow;
  fitContent?: boolean;
  align?: DataTableAlign;

  sortable?: false;
  searchable?: false;

  hideable?: boolean;
  pinnable?: boolean;
  reorderable?: boolean;

  getActions: (row: T) => DataTableAction<T>[];
};

export type DataTableColumn<T extends Record<string, unknown>> =
  | DataTableRegularColumn<T>
  | DataTableActionsColumn<T>;

export type DataTableColumnGroup<T extends Record<string, unknown>> = {
  key: string;
  headerName: ReactNode;
  description?: string;
  align?: DataTableAlign;
  fields?: Array<keyof T | string>;
  children?: DataTableColumnGroup<T>[];
};

export type DataTableRowGrouping<T extends Record<string, unknown>> = {
  field?: keyof T | string;
  fields?: Array<keyof T | string>;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  renderGroupHeader?: (
    value: DataTableGroupValue,
    rows: T[],
    collapsed: boolean,
    depth: number,
    path: DataTableGroupValue[],
  ) => ReactNode;
};

export type DataTableColumnVisibility = Record<string, boolean>;

export type DataTablePinnedColumns = {
  left: string[];
  right: string[];
};

export type DataTableAdvancedFilterOperator =
  | "contains"
  | "notContains"
  | "equals"
  | "notEquals"
  | "startsWith"
  | "endsWith"
  | "isEmpty"
  | "isNotEmpty";

export type DataTableAdvancedFilterConnector = "and" | "or";

export type DataTableColumnFilterOperator =
  | "contains"
  | "equals"
  | "notEquals"
  | "startsWith"
  | "endsWith"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "isEmpty"
  | "isNotEmpty";

/** Per-column filter applied from a column header. */
export type DataTableColumnFilter = {
  field: string;
  operator: DataTableColumnFilterOperator;
  value: string;
};

export type DataTableServerColumnFilter = DataTableColumnFilter;

export type DataTableAdvancedFilter = {
  id: string;
  field: string;
  operator: DataTableAdvancedFilterOperator;
  value: string;
  connector: DataTableAdvancedFilterConnector;
};

export type DataTableServerFilter = Omit<DataTableAdvancedFilter, "id">;

export type DataTableGetRowsParams = {
  paginated: boolean;
  page: number;
  pageSize: number;
  sortField: string | null;
  sortDirection: SortDirection;
  search: string;
  filters: DataTableServerFilter[];
  columnFilters: DataTableServerColumnFilter[];
  signal?: AbortSignal;
};

export type DataTableGetRowsResponse<T extends Record<string, unknown>> = {
  rows: T[];
  totalRows: number;
};

export type DataTableDataSource<T extends Record<string, unknown>> = {
  getRows: (
    params: DataTableGetRowsParams,
  ) => Promise<DataTableGetRowsResponse<T>>;
};

export type DataTableDataSourceCache<T extends Record<string, unknown>> = {
  get: (
    params: DataTableGetRowsParams,
  ) => DataTableGetRowsResponse<T> | undefined;
  set: (
    params: DataTableGetRowsParams,
    value: DataTableGetRowsResponse<T>,
  ) => void;
  clear?: () => void;
};

export type DataTableProps<T extends Record<string, unknown>> = {
  rows?: T[];
  columns: DataTableColumn<T>[];
  columnGroups?: DataTableColumnGroup<T>[];
  rowGrouping?: DataTableRowGrouping<T>;

  rowKey: DataTableRowKey<T>;

  layoutMode?: DataTableLayoutMode;
  size?: DataTableSize;
  tableWidth?: number | string;
  minTableWidth?: number | string;
  minTableHeight?: number | string;
  maxTableHeight?: number | string;
  striped?: boolean;
  showCellBorders?: boolean;
  showActionColumns?: boolean;

  storageKey?: string;

  /**
   * Query-string prefix for syncing the table state (search, sort, page,
   * columns, filters) with the URL, e.g. "dt_". Makes views shareable.
   */
  urlStateKey?: string;

  paginated?: boolean;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  dataSource?: DataTableDataSource<T>;
  dataSourceCache?: DataTableDataSourceCache<T>;
  dataSourceCacheTtl?: number;

  searchable?: boolean;
  searchPlaceholder?: string;
  searchDebounce?: number;

  columnFilters?: DataTableColumnFilter[];
  defaultColumnFilters?: DataTableColumnFilter[];
  onColumnFiltersChange?: (filters: DataTableColumnFilter[]) => void;

  checkboxSelection?: boolean;
  selectedRows?: React.Key[];
  onSelectedRowsChange?: (keys: React.Key[], rows: T[]) => void;

  emptyMessage?: ReactNode;

  sortField?: string | null;
  sortDirection?: SortDirection;
  onSortChange?: (sortField: string | null, direction: SortDirection) => void;

  columnVisibility?: DataTableColumnVisibility;
  defaultColumnVisibility?: DataTableColumnVisibility;
  onColumnVisibilityChange?: (visibility: DataTableColumnVisibility) => void;

  columnOrder?: string[];
  defaultColumnOrder?: string[];
  onColumnOrderChange?: (order: string[]) => void;

  manageColumns?: boolean;
  pinnedColumns?: DataTablePinnedColumns;
  defaultPinnedColumns?: DataTablePinnedColumns;
  onPinnedColumnsChange?: (pinned: DataTablePinnedColumns) => void;
  mode?: DataTableColumnManagerMode;
  showBackdrop?: boolean;
};

export type UseDataTableProps<T extends Record<string, unknown>> =
  DataTableProps<T>;

export type UseDataTableResult<T extends Record<string, unknown>> = {
  search: string;
  setSearch: (value: string) => void;
  advancedFilters: DataTableAdvancedFilter[];
  setAdvancedFilters: (filters: DataTableAdvancedFilter[]) => void;
  columnFilters: DataTableColumnFilter[];
  setColumnFilters: (filters: DataTableColumnFilter[]) => void;
  clearColumnFilters: () => void;
  searchableColumns: DataTableRegularColumn<T>[];

  sortField: string | null;
  sortDirection: SortDirection;
  toggleSort: (field: string, sortable?: boolean) => void;

  page: number;
  setPage: (page: number) => void;
  pageSize: number;
  setPageSize: (pageSize: number) => void;
  pageSizeOptions: number[];
  paginated: boolean;
  totalRows: number;
  totalPages: number;
  loading: boolean;
  isServerData: boolean;

  visibleRows: T[];
  /** Filtered and sorted rows before pagination. */
  filteredRows: T[];
  visibleColumns: DataTableColumn<T>[];

  selectedKeys: React.Key[];
  selectedKeySet: Set<React.Key>;
  setSelectedKeys: (keys: React.Key[]) => void;
  allVisibleSelected: boolean;
  someVisibleSelected: boolean;
  toggleRow: (row: T) => void;
  toggleAllVisible: () => void;

  columnVisibility: DataTableColumnVisibility;
  setColumnVisibility: (visibility: DataTableColumnVisibility) => void;
  toggleColumnVisibility: (field: string) => void;
  resetColumnVisibility: () => void;

  columnOrder: string[];
  setColumnOrder: (order: string[]) => void;
  reorderColumn: (field: string, toIndex: number) => void;
  resetColumnOrder: () => void;

  pinnedColumns: DataTablePinnedColumns;
  setPinnedColumns: (pinned: DataTablePinnedColumns) => void;
  pinColumn: (field: string, pin: DataTablePin | null) => void;
  resetPinnedColumns: () => void;

  getRowKey: (row: T) => React.Key;
  getColumnRawValue: (row: T, column: DataTableRegularColumn<T>) => ReactNode;
};
