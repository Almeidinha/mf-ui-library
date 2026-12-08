import { act, renderHook, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createDataTableDataSourceCache } from "./dataTableDataSource";
import type { DataTableColumn, DataTableDataSource } from "./types";
import { useDataTable } from "./useDataTable";

type Row = {
  id: number;
  name: string;
  role: string;
};

const columns: DataTableColumn<Row>[] = [
  {
    field: "name",
    headerName: "Name",
    searchable: true,
    sortable: true,
  },
  {
    field: "role",
    headerName: "Role",
    searchable: true,
    sortable: true,
  },
];

describe("useDataTable server data", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches rows from the data source and exposes loading state", async () => {
    const dataSource = {
      getRows: vi.fn().mockResolvedValue({
        rows: [{ id: 1, name: "Marli", role: "admin" }],
        totalRows: 42,
      }),
    };

    const { result } = renderHook(() =>
      useDataTable<Row>({
        rows: [],
        columns,
        rowKey: "id",
        paginated: true,
        searchable: true,
        dataSource,
      }),
    );

    await waitFor(() => {
      expect(dataSource.getRows).toHaveBeenCalledTimes(1);
      expect(result.current.loading).toBe(false);
      expect(result.current.totalRows).toBe(42);
      expect(result.current.visibleRows).toEqual([
        { id: 1, name: "Marli", role: "admin" },
      ]);
    });
  });

  it("uses the default cache when revisiting the same page", async () => {
    const dataSource = {
      getRows: vi.fn().mockImplementation(({ page }: { page: number }) =>
        Promise.resolve({
          rows: [{ id: page + 1, name: `Page ${page}`, role: "user" }],
          totalRows: 8,
        }),
      ),
    };

    const { result } = renderHook(() =>
      useDataTable<Row>({
        rows: [],
        columns,
        rowKey: "id",
        paginated: true,
        dataSource,
      }),
    );

    await waitFor(() => {
      expect(dataSource.getRows).toHaveBeenCalledTimes(1);
    });

    act(() => {
      result.current.setPage(1);
    });

    await waitFor(() => {
      expect(dataSource.getRows).toHaveBeenCalledTimes(2);
      expect(result.current.visibleRows[0]?.name).toBe("Page 1");
    });

    act(() => {
      result.current.setPage(0);
    });

    await waitFor(() => {
      expect(result.current.visibleRows[0]?.name).toBe("Page 0");
    });

    expect(dataSource.getRows).toHaveBeenCalledTimes(2);
  });

  it("sends server-side search, filters, and sorting params", async () => {
    const dataSource = {
      getRows: vi.fn().mockResolvedValue({
        rows: [{ id: 1, name: "Marli", role: "admin" }],
        totalRows: 1,
      }),
    };

    const { result } = renderHook(() =>
      useDataTable<Row>({
        rows: [],
        columns,
        rowKey: "id",
        paginated: true,
        searchable: true,
        searchDebounce: 0,
        dataSource,
      }),
    );

    await waitFor(() => {
      expect(dataSource.getRows).toHaveBeenCalledTimes(1);
    });

    act(() => {
      result.current.setPage(2);
    });

    await waitFor(() => {
      expect(dataSource.getRows).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2 }),
      );
    });

    act(() => {
      result.current.setAdvancedFilters([
        {
          id: "filter-1",
          field: "role",
          operator: "equals",
          value: "admin",
          connector: "and",
        },
      ]);
      result.current.setSearch("mar");
      result.current.toggleSort("name", true);
    });

    await waitFor(() => {
      expect(dataSource.getRows).toHaveBeenLastCalledWith(
        expect.objectContaining({
          page: 0,
          sortField: "name",
          sortDirection: "ASC",
          search: "mar",
          filters: [
            {
              field: "role",
              operator: "equals",
              value: "admin",
              connector: "and",
            },
          ],
        }),
      );
    });
  });
});

describe("useDataTable source isolation", () => {
  it.each(["default", "custom", "customWithoutClear"])(
    "does not reuse cached rows after changing sources (custom cache: %s)",
    async (cacheType) => {
      const firstSource = {
        getRows: vi.fn().mockResolvedValue({
          rows: [{ id: 1, name: "First", role: "user" }],
          totalRows: 1,
        }),
      };
      const secondSource = {
        getRows: vi.fn().mockResolvedValue({
          rows: [{ id: 2, name: "Second", role: "admin" }],
          totalRows: 1,
        }),
      };
      const baseCache = createDataTableDataSourceCache<Row>();
      const cache =
        cacheType === "default"
          ? undefined
          : cacheType === "custom"
            ? baseCache
            : { get: baseCache.get, set: baseCache.set };
      const { result, rerender } = renderHook(
        ({ dataSource }) =>
          useDataTable<Row>({
            columns,
            rows: [],
            rowKey: "id",
            dataSource,
            dataSourceCache: cache,
          }),
        { initialProps: { dataSource: firstSource } },
      );
      await waitFor(() =>
        expect(result.current.visibleRows[0]?.name).toBe("First"),
      );
      rerender({ dataSource: secondSource });
      expect(result.current.visibleRows).toEqual([]);
      await waitFor(() =>
        expect(result.current.visibleRows[0]?.name).toBe("Second"),
      );
      expect(secondSource.getRows).toHaveBeenCalledTimes(1);
    },
  );

  it("does not share pending requests or accept a late response from a previous source", async () => {
    let finishFirst!: (value: { rows: Row[]; totalRows: number }) => void;
    const firstSource = {
      getRows: vi.fn(
        () =>
          new Promise<{ rows: Row[]; totalRows: number }>((resolve) => {
            finishFirst = resolve;
          }),
      ),
    };
    const secondSource = {
      getRows: vi.fn().mockResolvedValue({
        rows: [{ id: 2, name: "Second", role: "admin" }],
        totalRows: 1,
      }),
    };
    const cache = createDataTableDataSourceCache<Row>();
    const { result, rerender } = renderHook(
      ({ dataSource }: { dataSource: DataTableDataSource<Row> }) =>
        useDataTable<Row>({
          columns,
          rows: [],
          rowKey: "id",
          dataSource,
          dataSourceCache: cache,
        }),
      { initialProps: { dataSource: firstSource } },
    );
    rerender({ dataSource: secondSource });
    await waitFor(() =>
      expect(result.current.visibleRows[0]?.name).toBe("Second"),
    );
    await act(async () => {
      finishFirst({
        rows: [{ id: 1, name: "First", role: "user" }],
        totalRows: 1,
      });
      await Promise.resolve();
    });
    expect(result.current.visibleRows[0]?.name).toBe("Second");
    act(() => result.current.setPage(1));
    await waitFor(() => expect(secondSource.getRows).toHaveBeenCalledTimes(2));
    act(() => result.current.setPage(0));
    await waitFor(() =>
      expect(result.current.visibleRows[0]?.name).toBe("Second"),
    );
    expect(secondSource.getRows).toHaveBeenCalledTimes(2);
  });

  it("exposes loading and clears it if a replacement source fails", async () => {
    const firstSource: DataTableDataSource<Row> = {
      getRows: vi.fn().mockResolvedValue({
        rows: [{ id: 1, name: "First", role: "user" }],
        totalRows: 1,
      }),
    };
    let rejectRequest!: (reason: Error) => void;
    const secondSource: DataTableDataSource<Row> = {
      getRows: () =>
        new Promise((_resolve, reject) => {
          rejectRequest = reject;
        }),
    };
    const { result, rerender } = renderHook(
      ({ dataSource }: { dataSource: DataTableDataSource<Row> }) =>
        useDataTable<Row>({ columns, rowKey: "id", dataSource }),
      { initialProps: { dataSource: firstSource } },
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    rerender({ dataSource: secondSource });
    expect(result.current.loading).toBe(true);
    await act(async () => {
      rejectRequest(new Error("Unavailable"));
      await Promise.resolve();
    });
    expect(result.current.loading).toBe(false);
    expect(result.current.visibleRows).toEqual([]);
  });

  it("restarts an aborted request during StrictMode effect replay", async () => {
    const dataSource = {
      getRows: vi.fn(
        ({ signal }: { signal?: AbortSignal }) =>
          new Promise<{ rows: Row[]; totalRows: number }>((resolve, reject) => {
            signal?.addEventListener("abort", () =>
              reject(new Error("aborted")),
            );
            queueMicrotask(() => {
              if (!signal?.aborted) {
                resolve({
                  rows: [{ id: 1, name: "Current", role: "user" }],
                  totalRows: 1,
                });
              }
            });
          }),
      ),
    };
    const { result } = renderHook(
      () => useDataTable<Row>({ columns, rows: [], rowKey: "id", dataSource }),
      { wrapper: StrictMode },
    );
    await waitFor(() =>
      expect(result.current.visibleRows[0]?.name).toBe("Current"),
    );
    expect(result.current.loading).toBe(false);
  });
});

describe("useDataTable sorting", () => {
  const rows: Row[] = [
    { id: 1, name: "Zoe", role: "user" },
    { id: 2, name: "Ada", role: "admin" },
  ];
  it("updates uncontrolled sorting while notifying the observer", () => {
    const onSortChange = vi.fn();
    const { result } = renderHook(() =>
      useDataTable({ rows, columns, rowKey: "id", onSortChange }),
    );
    act(() => result.current.toggleSort("name", true));
    expect(result.current.sortField).toBe("name");
    expect(result.current.sortDirection).toBe("ASC");
    expect(result.current.visibleRows[0].name).toBe("Ada");
    expect(onSortChange).toHaveBeenCalledWith("name", "ASC");
  });

  it("waits for controlled props and honors an explicit null field", () => {
    const onSortChange = vi.fn();
    const { result, rerender } = renderHook(
      ({
        field,
        direction,
      }: {
        field: string | null;
        direction: "ASC" | "DESC" | "NONE";
      }) =>
        useDataTable({
          rows,
          columns,
          rowKey: "id",
          sortField: field,
          sortDirection: direction,
          onSortChange,
        }),
      { initialProps: { field: null, direction: "NONE" } },
    );
    act(() => result.current.toggleSort("name", true));
    expect(onSortChange).toHaveBeenCalledWith("name", "ASC");
    expect(result.current.sortField).toBeNull();
    rerender({ field: "name", direction: "ASC" });
    expect(result.current.visibleRows[0].name).toBe("Ada");
    rerender({ field: null, direction: "NONE" });
    expect(result.current.sortField).toBeNull();
    expect(result.current.visibleRows).toEqual(rows);
  });
});

it("keeps selection commands stable across unrelated renders", () => {
  const rows: Row[] = [{ id: 1, name: "Ada", role: "admin" }];
  const onSelectedRowsChange = vi.fn();
  const { result, rerender } = renderHook(() =>
    useDataTable({ rows, columns, rowKey: "id", onSelectedRowsChange }),
  );
  const setSelectedKeys = result.current.setSelectedKeys;
  rerender();
  expect(result.current.setSelectedKeys).toBe(setSelectedKeys);
  act(() => setSelectedKeys([1]));
  expect(result.current.selectedKeys).toEqual([1]);
  expect(result.current.setSelectedKeys).toBe(setSelectedKeys);
  expect(onSelectedRowsChange).toHaveBeenCalledWith([1], rows);
});
