import { SortDirection } from "helpers/table-helpers";
import { useEffect } from "react";

import type {
  DataTableAdvancedFilter,
  DataTableColumnFilter,
  DataTablePinnedColumns,
} from "./types";

export type DataTableUrlState = {
  search?: string;
  advancedFilters?: DataTableAdvancedFilter[];
  columnFilters?: DataTableColumnFilter[];
  sortField?: string | null;
  sortDirection?: SortDirection;
  /** Zero-based, like the table state. It is written as 1-based. */
  page?: number;
  pageSize?: number;
  visibleColumns?: string[];
  columnOrder?: string[];
  pinnedColumns?: DataTablePinnedColumns;
};

const SORT_DIRECTIONS: SortDirection[] = ["ASC", "DESC", "NONE"];

function getParams(): URLSearchParams | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  return new URLSearchParams(window.location.search);
}

function splitList(value: string | null): string[] | undefined {
  if (value === null) {
    return undefined;
  }

  const list = value.split(",").filter(Boolean);

  return list.length > 0 ? list : [];
}

function parseJsonArray<T>(value: string | null): T[] | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const parsed: unknown = JSON.parse(value);

    return Array.isArray(parsed) ? (parsed as T[]) : undefined;
  } catch {
    return undefined;
  }
}

/** Reads the table state from the current URL. */
export function readDataTableUrlState(prefix = "dt_"): DataTableUrlState {
  const params = getParams();

  if (!params) {
    return {};
  }

  const state: DataTableUrlState = {};

  const search = params.get(`${prefix}q`);
  if (search) {
    state.search = search;
  }

  const sort = params.get(`${prefix}sort`);
  if (sort) {
    state.sortField = sort;
  }

  const direction = params.get(`${prefix}dir`);
  if (direction && SORT_DIRECTIONS.includes(direction as SortDirection)) {
    state.sortDirection = direction as SortDirection;
  }

  const page = Number(params.get(`${prefix}page`));
  if (Number.isInteger(page) && page > 0) {
    state.page = page - 1;
  }

  const size = Number(params.get(`${prefix}size`));
  if (Number.isInteger(size) && size > 0) {
    state.pageSize = size;
  }

  const visibleColumns = splitList(params.get(`${prefix}cols`));
  if (visibleColumns) {
    state.visibleColumns = visibleColumns;
  }

  const columnOrder = splitList(params.get(`${prefix}order`));
  if (columnOrder) {
    state.columnOrder = columnOrder;
  }

  const pinnedLeft = splitList(params.get(`${prefix}pinL`));
  const pinnedRight = splitList(params.get(`${prefix}pinR`));
  if (pinnedLeft || pinnedRight) {
    state.pinnedColumns = {
      left: pinnedLeft ?? [],
      right: pinnedRight ?? [],
    };
  }

  const filters = parseJsonArray<DataTableAdvancedFilter>(
    params.get(`${prefix}filters`),
  );
  if (filters) {
    state.advancedFilters = filters;
  }

  const columnFilters = parseJsonArray<DataTableColumnFilter>(
    params.get(`${prefix}cfilters`),
  );
  if (columnFilters) {
    state.columnFilters = columnFilters;
  }

  return state;
}

/** Writes the table state into the current URL without adding history entries. */
export function writeDataTableUrlState(
  state: DataTableUrlState,
  prefix = "dt_",
): void {
  if (typeof window === "undefined") {
    return;
  }

  const params = new URLSearchParams(window.location.search);

  const set = (key: string, value: string | undefined) => {
    if (value === undefined || value === "") {
      params.delete(`${prefix}${key}`);
    } else {
      params.set(`${prefix}${key}`, value);
    }
  };

  set("q", state.search);
  set("sort", state.sortField ?? undefined);
  set(
    "dir",
    state.sortDirection && state.sortDirection !== "NONE"
      ? state.sortDirection
      : undefined,
  );
  set(
    "page",
    state.page !== undefined && state.page > 0
      ? String(state.page + 1)
      : undefined,
  );
  set("size", state.pageSize ? String(state.pageSize) : undefined);
  set(
    "cols",
    state.visibleColumns?.length ? state.visibleColumns.join(",") : undefined,
  );
  set(
    "order",
    state.columnOrder?.length ? state.columnOrder.join(",") : undefined,
  );
  set(
    "pinL",
    state.pinnedColumns?.left.length
      ? state.pinnedColumns.left.join(",")
      : undefined,
  );
  set(
    "pinR",
    state.pinnedColumns?.right.length
      ? state.pinnedColumns.right.join(",")
      : undefined,
  );
  set(
    "filters",
    state.advancedFilters?.length
      ? JSON.stringify(state.advancedFilters)
      : undefined,
  );
  set(
    "cfilters",
    state.columnFilters?.length
      ? JSON.stringify(state.columnFilters)
      : undefined,
  );

  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;

  window.history.replaceState(null, "", nextUrl);
}

/** Keeps the URL in sync with the table state. */
export function useDataTableUrlSync(
  prefix: string | undefined,
  state: DataTableUrlState,
): void {
  const serialized = JSON.stringify(state);

  useEffect(() => {
    if (!prefix) {
      return;
    }

    writeDataTableUrlState(JSON.parse(serialized) as DataTableUrlState, prefix);
  }, [prefix, serialized]);
}
