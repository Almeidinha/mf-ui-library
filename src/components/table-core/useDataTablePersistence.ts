import { useEffect } from "react";

import { DataTableColumnVisibility, DataTablePinnedColumns } from "./types";

export function useDataTablePersistence(
  storageKey: string | undefined,
  columnManagementEnabled: boolean,
  columnVisibility: DataTableColumnVisibility,
  columnOrder: string[],
  pinnedColumns: DataTablePinnedColumns,
) {
  useEffect(() => {
    if (
      !columnManagementEnabled ||
      !storageKey ||
      typeof window === "undefined"
    ) {
      return;
    }

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          columnVisibility,
          columnOrder,
          pinnedColumns,
        }),
      );
    } catch {
      // ignore storage failures
    }
  }, [
    columnManagementEnabled,
    storageKey,
    columnVisibility,
    columnOrder,
    pinnedColumns,
  ]);
}
