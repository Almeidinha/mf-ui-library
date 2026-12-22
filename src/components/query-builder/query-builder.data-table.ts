import type {
  DataTableAdvancedFilter,
  DataTableAdvancedFilterOperator,
} from "components/data-table";

import {
  QueryCondition,
  QueryGroup,
  QueryOperator,
} from "./query-builder.shared";

const OPERATOR_MAP: Partial<
  Record<QueryOperator, DataTableAdvancedFilterOperator>
> = {
  equals: "equals",
  notEquals: "notEquals",
  contains: "contains",
  notContains: "notContains",
  startsWith: "startsWith",
  endsWith: "endsWith",
  isEmpty: "isEmpty",
  isNotEmpty: "isNotEmpty",
};

export type ToDataTableFiltersOptions = {
  /** Maps a QueryBuilder field id to a DataTable column field. */
  mapField?: (fieldId: string) => string;
  createId?: (condition: QueryCondition, index: number) => string;
};

export type ToDataTableFiltersResult = {
  filters: DataTableAdvancedFilter[];
  /** Conditions with no DataTable advanced-filter equivalent. */
  unsupported: QueryCondition[];
  /**
   * True when nested groups mixed and/or, since a flat filter list cannot
   * represent the tree exactly.
   */
  lossy: boolean;
};

type CollectedCondition = {
  condition: QueryCondition;
  conjunction: "and" | "or";
};

function collectConditions(
  group: QueryGroup,
  result: CollectedCondition[] = [],
): CollectedCondition[] {
  for (const child of group.children) {
    if (child.kind === "group") {
      collectConditions(child, result);
    } else {
      result.push({ condition: child, conjunction: group.conjunction });
    }
  }

  return result;
}

function toDataTableOperator(
  condition: QueryCondition,
): DataTableAdvancedFilterOperator | undefined {
  if (condition.operator === "isTrue" || condition.operator === "isFalse") {
    return "equals";
  }

  return OPERATOR_MAP[condition.operator];
}

function toFilterValue(condition: QueryCondition): string {
  if (condition.operator === "isTrue") {
    return "true";
  }

  if (condition.operator === "isFalse") {
    return "false";
  }

  const { value } = condition;

  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(String).join(", ");
  }

  return "";
}

/**
 * Converts a QueryBuilder tree into DataTable advanced filters.
 * Conditions the flat filter model cannot express are returned as
 * `unsupported` instead of being silently dropped.
 */
export function toDataTableAdvancedFilters(
  query: QueryGroup,
  options: ToDataTableFiltersOptions = {},
): ToDataTableFiltersResult {
  const {
    mapField = (fieldId: string) => fieldId,
    createId = (condition: QueryCondition) => condition.id,
  } = options;

  const collected = collectConditions(query);
  const filters: DataTableAdvancedFilter[] = [];
  const unsupported: QueryCondition[] = [];

  collected.forEach(({ condition, conjunction }, index) => {
    const operator = toDataTableOperator(condition);

    if (!operator) {
      unsupported.push(condition);
      return;
    }

    filters.push({
      id: createId(condition, index),
      field: mapField(condition.field),
      operator,
      value: toFilterValue(condition),
      connector: conjunction,
    });
  });

  const conjunctions = new Set(collected.map((item) => item.conjunction));

  return {
    filters,
    unsupported,
    lossy: conjunctions.size > 1,
  };
}
