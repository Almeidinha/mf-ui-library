import { ReactNode } from "react";

import { getColumnRawValue } from "./dataTableState.shared";
import type { DataTableRegularColumn } from "./types";

function toNumericValues<T extends Record<string, unknown>>(
  rows: T[],
  column: DataTableRegularColumn<T>,
): number[] {
  return rows
    .map((row) => Number(getColumnRawValue(row, column)))
    .filter((value) => Number.isFinite(value));
}

/** Computes the footer value for a column, or null when it has no aggregate. */
export function getAggregateValue<T extends Record<string, unknown>>(
  column: DataTableRegularColumn<T>,
  rows: T[],
): ReactNode {
  const aggregate = column.aggregate;

  if (aggregate === undefined) {
    return null;
  }

  if (typeof aggregate === "function") {
    return aggregate(rows);
  }

  if (aggregate === "count") {
    return rows.length;
  }

  const values = toNumericValues(rows, column);

  if (values.length === 0) {
    return null;
  }

  const total = values.reduce((sum, value) => sum + value, 0);

  switch (aggregate) {
    case "sum":
      return total;
    case "avg":
      return Number((total / values.length).toFixed(2));
    case "min":
      return Math.min(...values);
    case "max":
      return Math.max(...values);
    default:
      return null;
  }
}

export function hasAggregates<T extends Record<string, unknown>>(
  columns: DataTableRegularColumn<T>[],
): boolean {
  return columns.some((column) => column.aggregate !== undefined);
}
