import { afterEach, vi } from "vitest";

import {
  createDataTableDataSourceCache,
  scopeDataTableDataSourceCache,
} from "./dataTableDataSource";
import { DataTableGetRowsParams } from "./types";

const query = (page: number): DataTableGetRowsParams => ({
  paginated: true,
  page,
  pageSize: 10,
  sortField: null,
  sortDirection: "NONE",
  search: "",
  filters: [],
  columnFilters: [],
});
const response = { rows: [{ id: 1 }], totalRows: 1 };
afterEach(() => vi.restoreAllMocks());

describe("data source cache bounds", () => {
  it("evicts least-recently-used entries while retaining recently read pages", () => {
    const cache = createDataTableDataSourceCache({ maxEntries: 2 });
    cache.set(query(0), response);
    cache.set(query(1), response);
    expect(cache.get(query(0))).toEqual(response);
    cache.set(query(2), response);
    expect(cache.get(query(1))).toBeUndefined();
    expect(cache.get(query(0))).toEqual(response);
    expect(cache.get(query(2))).toEqual(response);
  });

  it("prunes expired entries and source ownership during unrelated writes", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(0);
    const cache = createDataTableDataSourceCache({ ttl: 100, maxEntries: 2 });
    const first = scopeDataTableDataSourceCache(cache, {});
    const second = scopeDataTableDataSourceCache(cache, {});
    first.set(query(0), response);
    now.mockReturnValue(101);
    cache.set(query(1), response);
    expect(first.get(query(0))).toBeUndefined();
    second.set(query(0), response);
    expect(second.get(query(0))).toEqual(response);
    expect(first.get(query(0))).toBeUndefined();
  });

  it("can disable caching and validates limits", () => {
    const cache = createDataTableDataSourceCache({ maxEntries: 0 });
    cache.set(query(0), response);
    expect(cache.get(query(0))).toBeUndefined();
    expect(() => createDataTableDataSourceCache({ maxEntries: -1 })).toThrow(
      RangeError,
    );
    expect(() => createDataTableDataSourceCache({ maxEntries: NaN })).toThrow(
      RangeError,
    );
  });
});
