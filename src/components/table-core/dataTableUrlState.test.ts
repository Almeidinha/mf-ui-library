import { beforeEach } from "vitest";

import {
  DataTableUrlState,
  readDataTableUrlState,
  writeDataTableUrlState,
} from "./dataTableUrlState";

function setUrl(search: string) {
  window.history.replaceState(null, "", `/${search}`);
}

const fullState: DataTableUrlState = {
  search: "alice",
  advancedFilters: [
    {
      id: "filter-1",
      field: "name",
      operator: "contains",
      value: "ali",
      connector: "and",
    },
  ],
  columnFilters: [{ field: "name", operator: "contains", value: "ali" }],
  sortField: "age",
  sortDirection: "DESC",
  page: 2,
  pageSize: 25,
  visibleColumns: ["name", "age"],
  columnOrder: ["age", "name"],
  pinnedColumns: { left: ["name"], right: ["age"] },
};

describe("dataTableUrlState", () => {
  beforeEach(() => {
    setUrl("");
  });

  it("reads every table param from the URL", () => {
    setUrl(
      "?dt_q=alice&dt_sort=age&dt_dir=DESC&dt_page=3&dt_size=25" +
        "&dt_cols=name,age&dt_order=age,name&dt_pinL=name&dt_pinR=age" +
        `&dt_filters=${encodeURIComponent(JSON.stringify(fullState.advancedFilters))}` +
        `&dt_cfilters=${encodeURIComponent(JSON.stringify(fullState.columnFilters))}` +
        "&unrelated=kept",
    );

    expect(readDataTableUrlState("dt_")).toEqual(fullState);
  });

  it("uses 1-based pages in the URL and 0-based in state", () => {
    setUrl("?dt_page=1");

    expect(readDataTableUrlState().page).toBe(0);
  });

  it("ignores invalid values", () => {
    setUrl("?dt_page=abc&dt_size=-2&dt_dir=SIDEWAYS&dt_filters=not-json");

    expect(readDataTableUrlState()).toEqual({});
  });

  it("writes the state and keeps unrelated params", () => {
    setUrl("?unrelated=kept&dt_q=old");

    writeDataTableUrlState(fullState, "dt_");

    const params = new URLSearchParams(window.location.search);
    expect(params.get("unrelated")).toBe("kept");
    expect(params.get("dt_q")).toBe("alice");
    expect(params.get("dt_sort")).toBe("age");
    expect(params.get("dt_dir")).toBe("DESC");
    expect(params.get("dt_page")).toBe("3");
    expect(params.get("dt_size")).toBe("25");
    expect(params.get("dt_cols")).toBe("name,age");
    expect(params.get("dt_order")).toBe("age,name");
    expect(params.get("dt_pinL")).toBe("name");
    expect(params.get("dt_pinR")).toBe("age");
    expect(JSON.parse(params.get("dt_filters") ?? "[]")).toHaveLength(1);
  });

  it("removes empty params", () => {
    setUrl("?dt_q=old&dt_sort=age&dt_dir=ASC&dt_page=4");

    writeDataTableUrlState(
      { search: "", sortField: null, sortDirection: "NONE", page: 0 },
      "dt_",
    );

    const params = new URLSearchParams(window.location.search);
    expect(params.get("dt_q")).toBeNull();
    expect(params.get("dt_sort")).toBeNull();
    expect(params.get("dt_dir")).toBeNull();
    expect(params.get("dt_page")).toBeNull();
  });

  it("round-trips the state", () => {
    writeDataTableUrlState(fullState, "dt_");

    expect(readDataTableUrlState("dt_")).toEqual(fullState);
  });
});
