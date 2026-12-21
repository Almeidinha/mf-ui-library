export type SortDirection = "ASC" | "DESC" | "NONE";

export function getNextSortDirection(direction: SortDirection): SortDirection {
  switch (direction) {
    case "NONE":
      return "ASC";
    case "ASC":
      return "DESC";
    case "DESC":
    default:
      return "NONE";
  }
}

export function compareValues(a: unknown, b: unknown) {
  if (a == null && b == null) {
    return 0;
  }
  if (a == null) {
    return 1;
  }
  if (b == null) {
    return -1;
  }

  if (typeof a === "number" && typeof b === "number") {
    if (a < b) {
      return -1;
    }
    if (a > b) {
      return 1;
    }
    return 0;
  }

  return String(a as unknown).localeCompare(String(b as unknown), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function paginateRows<T>(
  rows: T[],
  pageIndex: number,
  pageSize: number,
) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePageIndex = Math.min(Math.max(0, pageIndex), pageCount - 1);
  const start = safePageIndex * pageSize;

  return {
    rows: rows.slice(start, start + pageSize),
    pageIndex: safePageIndex,
    pageCount,
  };
}

export type CsvColumn<T> = {
  field: string;
  header?: string;
  /** Resolves the exported value; defaults to `row[field]`. */
  value?: (row: T) => unknown;
};

function stringifyCsvValue(value: unknown): string {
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

  try {
    return JSON.stringify(value) ?? "";
  } catch {
    return "";
  }
}

export function escapeCsvValue(value: unknown): string {
  const text = stringifyCsvValue(value);

  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Serializes rows into an RFC 4180-style CSV string. */
export function rowsToCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: CsvColumn<T>[],
): string {
  const header = columns
    .map((column) => escapeCsvValue(column.header ?? column.field))
    .join(",");

  const lines = rows.map((row) =>
    columns
      .map((column) =>
        escapeCsvValue(
          column.value ? column.value(row) : row[column.field],
        ),
      )
      .join(","),
  );

  return [header, ...lines].join("\n");
}

/** Triggers a browser download of a CSV string. No-op without a DOM. */
export function downloadCsv(csv: string, fileName = "export.csv"): void {
  if (
    typeof document === "undefined" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return;
  }

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
