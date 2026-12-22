import React, { ReactNode } from "react";

import { getColumnId } from "./dataTable.shared";
import { normalizeAdvancedFilterValue } from "./dataTableAdvancedFilters.shared";
import {
  DataTableAdvancedFilter,
  DataTableColumn,
  DataTableColumnVisibility,
  DataTablePinnedColumns,
  DataTableRegularColumn,
  DataTableServerFilter,
} from "./types";

export function readStoredState(storageKey?: string) {
  if (!storageKey || typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as {
      columnVisibility?: DataTableColumnVisibility;
      columnOrder?: string[];
      pinnedColumns?: DataTablePinnedColumns;
    };
  } catch {
    return null;
  }
}

export function getRowKeyValue<T extends Record<string, unknown>>(
  row: T,
  rowKey: keyof T | ((row: T) => React.Key),
): React.Key {
  if (typeof rowKey === "function") {
    return rowKey(row);
  }
  return row[rowKey] as React.Key;
}

export function isRegularColumn<T extends Record<string, unknown>>(
  column: DataTableColumn<T>,
): column is DataTableRegularColumn<T> {
  return column.type !== "actions";
}

export function getColumnFieldValue<T extends Record<string, unknown>>(
  row: T,
  column: DataTableRegularColumn<T>,
) {
  return row[column.field as keyof T];
}

export function getColumnRawValue<T extends Record<string, unknown>>(
  row: T,
  column: DataTableRegularColumn<T>,
): React.ReactNode {
  const fieldValue = getColumnFieldValue(row, column);

  if (column.valueGetter) {
    return column.valueGetter(fieldValue, row);
  }

  return fieldValue as React.ReactNode;
}

export function normalizeSearchValue(value: ReactNode) {
  return normalizeAdvancedFilterValue(value);
}

export function normalizeServerFilters(filters: DataTableAdvancedFilter[]) {
  return filters.map<DataTableServerFilter>(
    ({ field, operator, value, connector }) => ({
      field,
      operator,
      value,
      connector,
    }),
  );
}

export function buildDefaultVisibility<T extends Record<string, unknown>>(
  columns: DataTableColumn<T>[],
  defaultVisibility?: DataTableColumnVisibility,
): DataTableColumnVisibility {
  return columns.reduce<DataTableColumnVisibility>((acc, column) => {
    const field = getColumnId(column);
    acc[field] = defaultVisibility?.[field] ?? true;
    return acc;
  }, {});
}

export function buildDefaultOrder<T extends Record<string, unknown>>(
  columns: DataTableColumn<T>[],
  defaultOrder?: string[],
) {
  const fields = columns.map(getColumnId);
  const fieldSet = new Set(fields);

  if (!defaultOrder?.length) {
    return fields;
  }

  const validDefaultOrder = defaultOrder.filter((field) => fieldSet.has(field));
  const validDefaultOrderSet = new Set(validDefaultOrder);
  const missingFields = fields.filter(
    (field) => !validDefaultOrderSet.has(field),
  );

  return [...validDefaultOrder, ...missingFields];
}

export function normalizePinnedColumns(
  order: string[],
  pinned?: Partial<DataTablePinnedColumns>,
): DataTablePinnedColumns {
  const orderSet = new Set(order);
  const left = (pinned?.left ?? []).filter((field) => orderSet.has(field));
  const leftSet = new Set(left);
  const right = (pinned?.right ?? []).filter(
    (field) => orderSet.has(field) && !leftSet.has(field),
  );

  return { left, right };
}

export function buildDefaultPinnedColumns<T extends Record<string, unknown>>(
  columns: DataTableColumn<T>[],
  order: string[],
  defaultPinnedColumns?: Partial<DataTablePinnedColumns>,
): DataTablePinnedColumns {
  const defaultLeft = defaultPinnedColumns?.left ?? [];
  const defaultRight = defaultPinnedColumns?.right ?? [];

  const actionFields = columns
    .filter((column) => column.type === "actions")
    .map((column) => String(column.field));

  return normalizePinnedColumns(order, {
    left: defaultLeft,
    right: [...defaultRight, ...actionFields],
  });
}

export const EMPTY_PINNED_COLUMNS: DataTablePinnedColumns = {
  left: [],
  right: [],
};
