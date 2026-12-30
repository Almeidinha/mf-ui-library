import { describe, expect, it } from "vitest";

import { matchesCondition, matchesQuery } from "./query-builder.evaluate";
import {
  createCondition,
  createGroup,
  QueryCondition,
  QueryField,
} from "./query-builder.shared";

const fields: QueryField[] = [
  { id: "name", label: "Name", type: "text" },
  { id: "age", label: "Age", type: "number" },
  { id: "active", label: "Active", type: "boolean" },
  { id: "createdAt", label: "Created", type: "date" },
];

const row = {
  name: "Alice",
  age: 32,
  active: true,
  createdAt: "2024-01-15",
  meta: { team: "Data" },
};

function condition(patch: Partial<QueryCondition>): QueryCondition {
  return { ...createCondition("name"), ...patch };
}

describe("matchesCondition", () => {
  it("matches text case-insensitively", () => {
    expect(
      matchesCondition(row, condition({ operator: "contains", value: "ali" })),
    ).toBe(true);
    expect(
      matchesCondition(row, condition({ operator: "equals", value: "ALICE" })),
    ).toBe(true);
    expect(
      matchesCondition(row, condition({ operator: "startsWith", value: "bo" })),
    ).toBe(false);
  });

  it("coerces numbers for comparisons", () => {
    const age = fields[1];

    expect(
      matchesCondition(
        row,
        condition({ field: "age", operator: "gt", value: "30" }),
        age,
      ),
    ).toBe(true);
    expect(
      matchesCondition(
        row,
        condition({ field: "age", operator: "equals", value: "32" }),
        age,
      ),
    ).toBe(true);
    expect(
      matchesCondition(
        row,
        condition({
          field: "age",
          operator: "between",
          value: { from: 30, to: 40 },
        }),
        age,
      ),
    ).toBe(true);
    expect(
      matchesCondition(
        row,
        condition({ field: "age", operator: "lt", value: 10 }),
        age,
      ),
    ).toBe(false);
  });

  it("compares dates as timestamps", () => {
    expect(
      matchesCondition(
        row,
        condition({
          field: "createdAt",
          operator: "gt",
          value: "2024-01-01",
        }),
        fields[3],
      ),
    ).toBe(true);
  });

  it("handles empty and boolean operators", () => {
    expect(
      matchesCondition(
        row,
        condition({ field: "missing", operator: "isEmpty" }),
      ),
    ).toBe(true);
    expect(
      matchesCondition(
        row,
        condition({ field: "name", operator: "isNotEmpty" }),
      ),
    ).toBe(true);
    expect(
      matchesCondition(row, condition({ field: "active", operator: "isTrue" })),
    ).toBe(true);
    expect(
      matchesCondition(
        row,
        condition({ field: "active", operator: "isFalse" }),
      ),
    ).toBe(false);
  });

  it("treats string booleans by value, not truthiness", () => {
    const stringRow = { ...row, active: "false" };

    expect(
      matchesCondition(
        stringRow,
        condition({ field: "active", operator: "isTrue" }),
      ),
    ).toBe(false);
    expect(
      matchesCondition(
        stringRow,
        condition({ field: "active", operator: "isFalse" }),
      ),
    ).toBe(true);
    expect(
      matchesCondition(
        stringRow,
        condition({ field: "active", operator: "equals", value: false }),
        fields[2],
      ),
    ).toBe(true);
  });

  it("supports in and notIn", () => {
    expect(
      matchesCondition(
        row,
        condition({ operator: "in", value: ["Bob", "alice"] }),
      ),
    ).toBe(true);
    expect(
      matchesCondition(row, condition({ operator: "notIn", value: ["Bob"] })),
    ).toBe(true);
  });

  it("reads dot paths", () => {
    expect(
      matchesCondition(
        row,
        condition({ field: "meta.team", operator: "equals", value: "data" }),
      ),
    ).toBe(true);
  });
});

describe("matchesQuery", () => {
  it("matches an empty group", () => {
    expect(matchesQuery(row, createGroup("and"))).toBe(true);
  });

  it("combines nested groups with and/or", () => {
    const query = createGroup("and", [
      condition({ value: "Alice" }),
      createGroup("or", [
        condition({ field: "age", operator: "gt", value: 99 }),
        condition({ field: "active", operator: "isTrue" }),
      ]),
    ]);

    expect(matchesQuery(row, query, fields)).toBe(true);
  });

  it("fails when an and branch does not match", () => {
    const query = createGroup("and", [
      condition({ value: "Alice" }),
      condition({ field: "age", operator: "lt", value: 10 }),
    ]);

    expect(matchesQuery(row, query, fields)).toBe(false);
  });
});
