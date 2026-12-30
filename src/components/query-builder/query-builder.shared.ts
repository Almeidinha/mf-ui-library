export type QueryFieldType = "text" | "number" | "boolean" | "select" | "date";

export type QueryFieldOption = {
  value: string;
  label: string;
};

export type QueryField = {
  id: string;
  label: string;
  type: QueryFieldType;
  /** Options for `select` fields. */
  options?: QueryFieldOption[];
  /** Overrides the operators derived from the field type. */
  operators?: QueryOperator[];
};

export type QueryOperator =
  | "equals"
  | "notEquals"
  | "contains"
  | "notContains"
  | "startsWith"
  | "endsWith"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "between"
  | "in"
  | "notIn"
  | "isEmpty"
  | "isNotEmpty"
  | "isTrue"
  | "isFalse";

export const QUERY_OPERATOR_LABELS: Record<QueryOperator, string> = {
  equals: "equals",
  notEquals: "not equals",
  contains: "contains",
  notContains: "does not contain",
  startsWith: "starts with",
  endsWith: "ends with",
  gt: "greater than",
  gte: "greater or equal",
  lt: "less than",
  lte: "less or equal",
  between: "between",
  in: "in",
  notIn: "not in",
  isEmpty: "is empty",
  isNotEmpty: "is not empty",
  isTrue: "is true",
  isFalse: "is false",
};

export type QueryCondition = {
  id: string;
  kind: "condition";
  field: string;
  operator: QueryOperator;
  value?: unknown;
};

export type QueryGroup = {
  id: string;
  kind: "group";
  conjunction: "and" | "or";
  children: QueryNode[];
};

export type QueryNode = QueryCondition | QueryGroup;

const BASE_OPERATORS: Record<QueryFieldType, QueryOperator[]> = {
  text: [
    "equals",
    "notEquals",
    "contains",
    "notContains",
    "startsWith",
    "endsWith",
    "isEmpty",
    "isNotEmpty",
  ],
  number: [
    "equals",
    "notEquals",
    "gt",
    "gte",
    "lt",
    "lte",
    "between",
    "isEmpty",
    "isNotEmpty",
  ],
  date: [
    "equals",
    "notEquals",
    "gt",
    "gte",
    "lt",
    "lte",
    "between",
    "isEmpty",
    "isNotEmpty",
  ],
  boolean: ["isTrue", "isFalse"],
  select: ["equals", "notEquals", "in", "notIn", "isEmpty", "isNotEmpty"],
};

export function getOperatorsForField(
  field: QueryField | undefined,
): QueryOperator[] {
  if (!field) {
    return [];
  }

  return field.operators ?? BASE_OPERATORS[field.type];
}

export function operatorNeedsValue(operator: QueryOperator): boolean {
  return !["isEmpty", "isNotEmpty", "isTrue", "isFalse"].includes(operator);
}

export function operatorNeedsRange(operator: QueryOperator): boolean {
  return operator === "between";
}

let queryIdCounter = 0;

export function createQueryId(prefix = "query"): string {
  queryIdCounter += 1;
  return `${prefix}-${queryIdCounter}`;
}

export function createCondition(
  fieldId: string,
  operator: QueryOperator = "equals",
): QueryCondition {
  return {
    id: createQueryId("condition"),
    kind: "condition",
    field: fieldId,
    operator,
    value: "",
  };
}

export function createGroup(
  conjunction: "and" | "or" = "and",
  children: QueryNode[] = [],
): QueryGroup {
  return {
    id: createQueryId("group"),
    kind: "group",
    conjunction,
    children,
  };
}

export function createDefaultQuery(fields: QueryField[]): QueryGroup {
  const firstField = fields[0];

  return createGroup(
    "and",
    firstField
      ? [
          createCondition(
            firstField.id,
            getOperatorsForField(firstField)[0] ?? "equals",
          ),
        ]
      : [],
  );
}

/** Immutably replaces the node with the given id. Untouched subtrees keep
 * their identity so memoized editors can skip re-rendering them. */
export function updateNode(
  group: QueryGroup,
  id: string,
  updater: (node: QueryNode) => QueryNode,
): QueryGroup {
  if (group.id === id) {
    const updated = updater(group);

    return updated.kind === "group" ? updated : group;
  }

  let changed = false;
  const children = group.children.map((child) => {
    if (child.id === id) {
      changed = true;
      return updater(child);
    }

    if (child.kind === "group") {
      const next = updateNode(child, id, updater);
      if (next !== child) {
        changed = true;
      }
      return next;
    }

    return child;
  });

  return changed ? { ...group, children } : group;
}

/** Immutably removes the node with the given id from any depth. */
export function removeNode(group: QueryGroup, id: string): QueryGroup {
  let changed = false;
  const children: QueryNode[] = [];

  for (const child of group.children) {
    if (child.id === id) {
      changed = true;
      continue;
    }
    if (child.kind === "group") {
      const next = removeNode(child, id);
      if (next !== child) {
        changed = true;
      }
      children.push(next);
    } else {
      children.push(child);
    }
  }

  return changed ? { ...group, children } : group;
}

/** Immutably appends a node to the group with the given id. */
export function addNode(
  group: QueryGroup,
  groupId: string,
  node: QueryNode,
): QueryGroup {
  if (group.id === groupId) {
    return { ...group, children: [...group.children, node] };
  }

  let changed = false;
  const children = group.children.map((child) => {
    if (child.kind !== "group") {
      return child;
    }
    const next = addNode(child, groupId, node);
    if (next !== child) {
      changed = true;
    }
    return next;
  });

  return changed ? { ...group, children } : group;
}

export function countConditions(group: QueryGroup): number {
  return group.children.reduce(
    (total, child) =>
      total + (child.kind === "group" ? countConditions(child) : 1),
    0,
  );
}
