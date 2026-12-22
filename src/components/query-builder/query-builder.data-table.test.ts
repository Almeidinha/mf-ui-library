import { describe, expect, it } from "vitest";

import { toDataTableAdvancedFilters } from "./query-builder.data-table";
import {
  createCondition,
  createGroup,
  QueryCondition,
} from "./query-builder.shared";

function text(patch: Partial<QueryCondition>): QueryCondition {
  return { ...createCondition("name"), ...patch };
}

describe("toDataTableAdvancedFilters", () => {
  it("maps supported conditions to filters", () => {
    const query = createGroup("and", [
      text({ field: "name", operator: "contains", value: "ali" }),
      text({ field: "status", operator: "equals", value: "open" }),
    ]);

    const { filters, unsupported, lossy } = toDataTableAdvancedFilters(query);

    expect(filters).toHaveLength(2);
    expect(filters[0]).toMatchObject({
      field: "name",
      operator: "contains",
      value: "ali",
      connector: "and",
    });
    expect(filters[1]).toMatchObject({
      field: "status",
      operator: "equals",
      value: "open",
      connector: "and",
    });
    expect(filters.map((filter) => filter.id)).toEqual(
      query.children.map((child) => child.id),
    );
    expect(unsupported).toHaveLength(0);
    expect(lossy).toBe(false);
  });

  it("uses the group conjunction", () => {
    const query = createGroup("or", [
      text({ operator: "equals", value: "a" }),
      text({ operator: "equals", value: "b" }),
    ]);

    expect(
      toDataTableAdvancedFilters(query).filters.every(
        (filter) => filter.connector === "or",
      ),
    ).toBe(true);
  });

  it("maps boolean operators to equals", () => {
    const query = createGroup("and", [
      text({ field: "active", operator: "isTrue" }),
      text({ field: "active", operator: "isFalse" }),
    ]);

    const { filters } = toDataTableAdvancedFilters(query);

    expect(filters[0]).toMatchObject({ operator: "equals", value: "true" });
    expect(filters[1]).toMatchObject({ operator: "equals", value: "false" });
  });

  it("reports unsupported operators instead of dropping them", () => {
    const query = createGroup("and", [
      text({ field: "age", operator: "gt", value: 30 }),
      text({ operator: "contains", value: "ok" }),
    ]);

    const { filters, unsupported } = toDataTableAdvancedFilters(query);

    expect(filters).toHaveLength(1);
    expect(unsupported).toEqual([query.children[0]]);
  });

  it("flags mixed conjunctions as lossy", () => {
    const query = createGroup("and", [
      text({ operator: "equals", value: "a" }),
      createGroup("or", [text({ operator: "equals", value: "b" })]),
    ]);

    expect(toDataTableAdvancedFilters(query).lossy).toBe(true);
  });

  it("supports field mapping and custom ids", () => {
    const query = createGroup("and", [
      text({ field: "name", operator: "equals", value: "x" }),
    ]);

    const { filters } = toDataTableAdvancedFilters(query, {
      mapField: (fieldId) => `col_${fieldId}`,
      createId: (_, index) => `filter-${index}`,
    });

    expect(filters[0]).toMatchObject({ id: "filter-0", field: "col_name" });
  });

  it("stringifies primitive values and keeps empty values", () => {
    const query = createGroup("and", [
      text({ operator: "equals", value: 12 }),
      text({ operator: "isEmpty", value: undefined }),
    ]);

    const { filters } = toDataTableAdvancedFilters(query);

    expect(filters[0].value).toBe("12");
    expect(filters[1].value).toBe("");
  });
});
