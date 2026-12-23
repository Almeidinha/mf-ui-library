import type {
  DataTableColumnFilter,
  DataTableColumnFilterOperator,
} from "./types";

export const DATA_TABLE_COLUMN_FILTER_OPTIONS: Array<{
  value: DataTableColumnFilterOperator;
  label: string;
}> = [
  { value: "contains", label: "Contains" },
  { value: "equals", label: "Equals" },
  { value: "notEquals", label: "Does not equal" },
  { value: "startsWith", label: "Starts with" },
  { value: "endsWith", label: "Ends with" },
  { value: "gt", label: "Greater than" },
  { value: "gte", label: "Greater or equal" },
  { value: "lt", label: "Less than" },
  { value: "lte", label: "Less or equal" },
  { value: "isEmpty", label: "Is empty" },
  { value: "isNotEmpty", label: "Is not empty" },
];

export const isColumnFilterValueRequired = (
  operator: DataTableColumnFilterOperator,
) => operator !== "isEmpty" && operator !== "isNotEmpty";

function toCellText(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (
    typeof value === "number" ||
    typeof value === "boolean" ||
    typeof value === "bigint"
  ) {
    return String(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return JSON.stringify(value) ?? "";
}

function toComparable(value: string): number | string {
  const trimmed = value.trim();
  const asNumber = Number(trimmed);

  if (trimmed !== "" && Number.isFinite(asNumber)) {
    return asNumber;
  }

  return trimmed.toLowerCase();
}

function compareValues(a: string, b: string): number {
  const left = toComparable(a);
  const right = toComparable(b);

  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

/** Applies one column filter to a raw cell value. */
export function matchesColumnFilter(
  rawValue: unknown,
  filter: DataTableColumnFilter,
): boolean {
  const source = toCellText(rawValue);
  const query = filter.value;

  switch (filter.operator) {
    case "isEmpty":
      return source.trim() === "";
    case "isNotEmpty":
      return source.trim() !== "";
    case "contains":
      return source.toLowerCase().includes(query.toLowerCase());
    case "equals":
      return compareValues(source, query) === 0;
    case "notEquals":
      return compareValues(source, query) !== 0;
    case "startsWith":
      return source.toLowerCase().startsWith(query.toLowerCase());
    case "endsWith":
      return source.toLowerCase().endsWith(query.toLowerCase());
    case "gt":
      return compareValues(source, query) > 0;
    case "gte":
      return compareValues(source, query) >= 0;
    case "lt":
      return compareValues(source, query) < 0;
    case "lte":
      return compareValues(source, query) <= 0;
    default:
      return true;
  }
}

export function upsertColumnFilter(
  filters: DataTableColumnFilter[],
  next: DataTableColumnFilter,
): DataTableColumnFilter[] {
  const index = filters.findIndex((filter) => filter.field === next.field);

  if (index < 0) {
    return [...filters, next];
  }

  return filters.map((filter) => (filter.field === next.field ? next : filter));
}
