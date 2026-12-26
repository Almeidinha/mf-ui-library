import { renderHook } from "@testing-library/react";

import type { DataTableColumn } from "./types";
import { useDataTablePinnedStyles } from "./useDataTablePinnedStyles";

type Row = Record<string, unknown>;

const columns: DataTableColumn<Row>[] = [
  { field: "id", headerName: "ID", width: 70 },
  { field: "firstName", headerName: "First name" },
  { field: "lastName", headerName: "Last name", width: 120 },
];

const pinnedColumns = { left: ["id", "firstName"], right: [] };

it("offsets pinned columns by estimated widths by default", () => {
  const { result } = renderHook(() =>
    useDataTablePinnedStyles({
      visibleColumns: columns,
      pinnedColumns,
      checkboxSelection: false,
      borderColor: "#000",
    }),
  );

  expect(result.current.leftOffsets).toEqual({ id: 0, firstName: 70 });
  expect(result.current.stickyStyles.firstName?.left).toBe(70);
});

it("follows user-resized widths for sticky offsets", () => {
  const { result, rerender } = renderHook(
    ({ resizedWidths }: { resizedWidths?: Record<string, number> }) =>
      useDataTablePinnedStyles({
        visibleColumns: columns,
        pinnedColumns,
        checkboxSelection: false,
        borderColor: "#000",
        resizedWidths,
      }),
    {
      initialProps: {
        resizedWidths: undefined as Record<string, number> | undefined,
      },
    },
  );

  rerender({ resizedWidths: { id: 163 } });

  expect(result.current.columnWidthMap.id).toBe(163);
  expect(result.current.leftOffsets.firstName).toBe(163);
  expect(result.current.stickyStyles.firstName?.left).toBe(163);
});
