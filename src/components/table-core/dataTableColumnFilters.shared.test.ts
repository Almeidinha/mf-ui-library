import { describe, expect, it } from "vitest";

import {
  isColumnFilterValueRequired,
  matchesColumnFilter,
  upsertColumnFilter,
} from "./dataTableColumnFilters.shared";
import { DataTableColumnFilter } from "./types";

function filter(patch: Partial<DataTableColumnFilter>): DataTableColumnFilter {
  return { field: "name", operator: "contains", value: "", ...patch };
}

describe("matchesColumnFilter", () => {
  it("matches text operators case-insensitively", () => {
    expect(matchesColumnFilter("Alice", filter({ value: "ali" }))).toBe(true);
    expect(
      matchesColumnFilter(
        "Alice",
        filter({ operator: "startsWith", value: "AL" }),
      ),
    ).toBe(true);
    expect(
      matchesColumnFilter(
        "Alice",
        filter({ operator: "endsWith", value: "ce" }),
      ),
    ).toBe(true);
    expect(
      matchesColumnFilter(
        "Alice",
        filter({ operator: "equals", value: "alice" }),
      ),
    ).toBe(true);
    expect(
      matchesColumnFilter(
        "Alice",
        filter({ operator: "notEquals", value: "bob" }),
      ),
    ).toBe(true);
  });

  it("compares numbers numerically", () => {
    expect(
      matchesColumnFilter(10, filter({ operator: "gt", value: "9" })),
    ).toBe(true);
    expect(
      matchesColumnFilter(10, filter({ operator: "lt", value: "9" })),
    ).toBe(false);
    expect(
      matchesColumnFilter("10", filter({ operator: "equals", value: "10.0" })),
    ).toBe(true);
    expect(
      matchesColumnFilter(10, filter({ operator: "gte", value: "10" })),
    ).toBe(true);
    expect(
      matchesColumnFilter(10, filter({ operator: "lte", value: "9" })),
    ).toBe(false);
  });

  it("handles empty values", () => {
    expect(matchesColumnFilter(null, filter({ operator: "isEmpty" }))).toBe(
      true,
    );
    expect(matchesColumnFilter("  ", filter({ operator: "isEmpty" }))).toBe(
      true,
    );
    expect(matchesColumnFilter("x", filter({ operator: "isEmpty" }))).toBe(
      false,
    );
    expect(matchesColumnFilter("x", filter({ operator: "isNotEmpty" }))).toBe(
      true,
    );
  });

  it("knows which operators need a value", () => {
    expect(isColumnFilterValueRequired("contains")).toBe(true);
    expect(isColumnFilterValueRequired("isEmpty")).toBe(false);
    expect(isColumnFilterValueRequired("isNotEmpty")).toBe(false);
  });
});

describe("upsertColumnFilter", () => {
  it("adds and replaces by field", () => {
    const first = filter({ field: "name", value: "a" });
    const withFirst = upsertColumnFilter([], first);
    expect(withFirst).toEqual([first]);

    const updated = filter({ field: "name", value: "b" });
    expect(upsertColumnFilter(withFirst, updated)).toEqual([updated]);

    const other = filter({ field: "age", operator: "gt", value: "30" });
    expect(upsertColumnFilter(withFirst, other)).toEqual([first, other]);
  });
});
