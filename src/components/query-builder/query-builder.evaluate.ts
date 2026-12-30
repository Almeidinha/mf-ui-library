import {
  QueryCondition,
  QueryField,
  QueryGroup,
  QueryNode,
} from "./query-builder.shared";

export type QueryRow = Record<string, unknown>;

function getRowValue(row: QueryRow, path: string): unknown {
  if (path in row) {
    return row[path];
  }

  return path.split(".").reduce<unknown>((current, key) => {
    if (current && typeof current === "object") {
      return (current as QueryRow)[key];
    }

    return undefined;
  }, row);
}

function toNumber(value: unknown): number | undefined {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toTimestamp(value: unknown): number | undefined {
  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === "number") {
    return value;
  }

  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? undefined : parsed;
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim() === "";
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

function normalize(value: unknown, field?: QueryField): unknown {
  if (value === null || value === undefined) {
    return undefined;
  }

  switch (field?.type) {
    case "number":
      return toNumber(value);
    case "date":
      return toTimestamp(value);
    case "boolean":
      // String booleans from APIs ("false") must not coerce to true.
      return typeof value === "string"
        ? value.trim().toLowerCase() === "true"
        : Boolean(value);
    default:
      return typeof value === "string" ? value.toLowerCase() : value;
  }
}

function toDisplayString(value: unknown): string {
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

function valuesEqual(a: unknown, b: unknown): boolean {
  if (a === undefined || b === undefined) {
    return a === b;
  }

  if (typeof a === "number" && typeof b === "number") {
    return a === b;
  }

  if (typeof a === "boolean" || typeof b === "boolean") {
    return Boolean(a) === Boolean(b);
  }

  return toDisplayString(a).toLowerCase() === toDisplayString(b).toLowerCase();
}

function compare(a: unknown, b: unknown): number | undefined {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }

  if (a === undefined || b === undefined) {
    return undefined;
  }

  return toDisplayString(a).localeCompare(toDisplayString(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function toRange(value: unknown): [unknown, unknown] {
  if (Array.isArray(value)) {
    return [value[0], value[1]];
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return [record.from, record.to];
  }

  return [undefined, undefined];
}

function asText(value: unknown): string {
  return toDisplayString(value).toLowerCase();
}

export function matchesCondition(
  row: QueryRow,
  condition: QueryCondition,
  field?: QueryField,
): boolean {
  const raw = getRowValue(row, condition.field);
  const expected = condition.value;

  switch (condition.operator) {
    case "isEmpty":
      return isEmptyValue(raw);
    case "isNotEmpty":
      return !isEmptyValue(raw);
    case "isTrue":
      return normalize(raw, field) === true;
    case "isFalse":
      return normalize(raw, field) !== true;
    default:
      break;
  }

  const normalizedRow = normalize(raw, field);
  const normalizedExpected = normalize(expected, field);

  switch (condition.operator) {
    case "equals":
      return valuesEqual(normalizedRow, normalizedExpected);
    case "notEquals":
      return !valuesEqual(normalizedRow, normalizedExpected);
    case "contains":
      return asText(raw).includes(asText(expected));
    case "notContains":
      return !asText(raw).includes(asText(expected));
    case "startsWith":
      return asText(raw).startsWith(asText(expected));
    case "endsWith":
      return asText(raw).endsWith(asText(expected));
    case "gt": {
      const result = compare(normalizedRow, normalizedExpected);
      return result !== undefined && result > 0;
    }
    case "gte": {
      const result = compare(normalizedRow, normalizedExpected);
      return result !== undefined && result >= 0;
    }
    case "lt": {
      const result = compare(normalizedRow, normalizedExpected);
      return result !== undefined && result < 0;
    }
    case "lte": {
      const result = compare(normalizedRow, normalizedExpected);
      return result !== undefined && result <= 0;
    }
    case "between": {
      const [from, to] = toRange(expected);
      const lower = compare(normalizedRow, normalize(from, field));
      const upper = compare(normalizedRow, normalize(to, field));
      return (
        lower !== undefined && upper !== undefined && lower >= 0 && upper <= 0
      );
    }
    case "in":
    case "notIn": {
      const list = Array.isArray(expected) ? expected : [];
      const found = list.some((item) =>
        valuesEqual(normalizedRow, normalize(item, field)),
      );
      return condition.operator === "in" ? found : !found;
    }
    default:
      return true;
  }
}

function matchesNode(
  row: QueryRow,
  node: QueryNode,
  fieldMap: Map<string, QueryField>,
): boolean {
  if (node.kind === "group") {
    return matchesGroup(row, node, fieldMap);
  }

  return matchesCondition(row, node, fieldMap.get(node.field));
}

function matchesGroup(
  row: QueryRow,
  group: QueryGroup,
  fieldMap: Map<string, QueryField>,
): boolean {
  // An empty group is not a constraint.
  if (group.children.length === 0) {
    return true;
  }

  return group.conjunction === "and"
    ? group.children.every((child) => matchesNode(row, child, fieldMap))
    : group.children.some((child) => matchesNode(row, child, fieldMap));
}

/** Evaluates a QueryBuilder tree against one row. */
export function matchesQuery(
  row: QueryRow,
  query: QueryGroup,
  fields: QueryField[] = [],
): boolean {
  const fieldMap = new Map(fields.map((field) => [field.id, field]));

  return matchesGroup(row, query, fieldMap);
}
