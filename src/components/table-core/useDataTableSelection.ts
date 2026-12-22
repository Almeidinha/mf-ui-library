import { Key, useCallback, useMemo, useState } from "react";

import { getRowKeyValue } from "./dataTableState.shared";
import { UseDataTableProps } from "./types";

type SelectionOptions<T extends Record<string, unknown>> = Pick<
  UseDataTableProps<T>,
  "selectedRows" | "onSelectedRowsChange" | "rowKey"
> & { sourceRows: T[] };

export function useDataTableSelection<T extends Record<string, unknown>>({
  selectedRows,
  onSelectedRowsChange,
  rowKey,
  sourceRows,
}: SelectionOptions<T>) {
  const [internalSelectedKeys, setInternalSelectedKeys] = useState<Key[]>([]);
  const selectedKeys = selectedRows ?? internalSelectedKeys;
  const selectedKeySet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  const setSelectedKeys = useCallback(
    (keys: Key[]) => {
      if (selectedRows === undefined) {
        setInternalSelectedKeys(keys);
      }
      const nextKeys = new Set(keys);
      onSelectedRowsChange?.(
        keys,
        sourceRows.filter((row) => nextKeys.has(getRowKeyValue(row, rowKey))),
      );
    },
    [selectedRows, onSelectedRowsChange, sourceRows, rowKey],
  );
  return { selectedKeys, selectedKeySet, setSelectedKeys };
}
