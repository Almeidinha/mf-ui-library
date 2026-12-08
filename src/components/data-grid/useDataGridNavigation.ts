import { useMergedRefs, useOnClickOutside } from "hooks";
import {
  Key,
  KeyboardEvent,
  RefCallback,
  RefObject,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { VirtuosoHandle } from "react-virtuoso";

import {
  GroupedBodyEntry,
  isActionsColumn,
} from "../data-table/dataTable.shared";
import { ResolvedBodyCell } from "../data-table/useDataTableBodySpans";
import {
  CHECKBOX_COLUMN_FIELD,
  EMPTY_FOCUSABLE_CELL_MAP,
  EMPTY_FOCUSABLE_CELLS,
  EMPTY_SLOT_OWNER_MAP,
  getGridCellDomId,
  getGridSlotKey,
} from "./dataGrid.shared";
import { FocusableCellDomProps, FocusableGridCell } from "./types";

type NavigationOptions<T extends Record<string, unknown>> = {
  cellSelection: boolean;
  visibleRows: T[];
  groupedBodyEntries: GroupedBodyEntry<T>[];
  headerRowCount: number;
  totalColumnCount: number;
  checkboxSelection: boolean;
  selectedKeySet: Set<Key>;
  hasBodySpans: boolean;
  bodyCellsByKey: Map<Key, ResolvedBodyCell<T>[]>;
  defaultBodyCells: ResolvedBodyCell<T>[];
  shouldVirtualizeBody: boolean;
  tableAreaRef: RefObject<HTMLDivElement | null>;
  virtuosoRef: RefObject<VirtuosoHandle | null>;
  toggleGroup: (key: string) => void;
  toggleRowSelection: (key: Key) => void;
};

type NavigationResult = {
  activeCellKey: string | null;
  mergedContainerRef: RefCallback<HTMLDivElement>;
  getFocusableCellProps: (cell: FocusableGridCell) => FocusableCellDomProps;
  actionTriggerRefs: RefObject<Record<string, HTMLButtonElement | null>>;
  totalGridRows: number;
};

export function useDataGridNavigation<T extends Record<string, unknown>>({
  cellSelection,
  visibleRows,
  groupedBodyEntries,
  headerRowCount,
  totalColumnCount,
  checkboxSelection,
  selectedKeySet,
  hasBodySpans,
  bodyCellsByKey,
  defaultBodyCells,
  shouldVirtualizeBody,
  tableAreaRef,
  virtuosoRef,
  toggleGroup,
  toggleRowSelection,
}: NavigationOptions<T>): NavigationResult {
  const cellRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const actionTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>(
    {},
  );
  const focusableCells = useMemo<FocusableGridCell[]>(() => {
    if (!cellSelection) {
      return EMPTY_FOCUSABLE_CELLS;
    }

    const cells: FocusableGridCell[] = [];

    if (visibleRows.length === 0) {
      cells.push({
        key: "empty",
        kind: "empty",
        itemIndex: 0,
        rowIndex: headerRowCount + 1,
        colIndex: 1,
        rowSpan: 1,
        colSpan: totalColumnCount,
      });

      return cells;
    }

    groupedBodyEntries.forEach((entry, rowIndex) => {
      const gridRowIndex = headerRowCount + rowIndex + 1;

      if (entry.type === "group") {
        cells.push({
          key: `group-row-${entry.key}`,
          kind: "group-row",
          itemIndex: rowIndex,
          rowIndex: gridRowIndex,
          colIndex: 1,
          rowSpan: 1,
          colSpan: totalColumnCount,
          groupKey: entry.key,
          collapsed: entry.collapsed,
          collapsible: entry.collapsible,
        });
        return;
      }

      if (checkboxSelection) {
        cells.push({
          key: `${entry.key}-${CHECKBOX_COLUMN_FIELD}`,
          kind: "body-checkbox",
          itemIndex: rowIndex,
          rowIndex: gridRowIndex,
          colIndex: 1,
          rowSpan: 1,
          colSpan: 1,
          rowKey: entry.key,
          selected: selectedKeySet.has(entry.key),
        });
      }

      const resolvedBodyCells: ResolvedBodyCell<T>[] =
        hasBodySpans && bodyCellsByKey.has(entry.key)
          ? (bodyCellsByKey.get(entry.key) ?? defaultBodyCells)
          : defaultBodyCells;

      resolvedBodyCells.forEach(
        ({ renderedColumn, columnStart, colSpan, rowSpan }) => {
          const gridColumnStart =
            Number(columnStart) + (checkboxSelection ? 1 : 0);

          cells.push({
            key: `${entry.key}-${renderedColumn.field}`,
            kind: isActionsColumn(renderedColumn.column)
              ? "body-actions"
              : "body-cell",
            itemIndex: rowIndex,
            rowIndex: gridRowIndex,
            colIndex: gridColumnStart,
            rowSpan,
            colSpan,
            rowKey: entry.key,
            selected: selectedKeySet.has(entry.key),
          });
        },
      );
    });

    return cells;
  }, [
    cellSelection,
    checkboxSelection,
    headerRowCount,
    visibleRows.length,
    groupedBodyEntries,
    totalColumnCount,
    selectedKeySet,
    hasBodySpans,
    bodyCellsByKey,
    defaultBodyCells,
  ]);

  const focusableCellMap = useMemo(
    () =>
      cellSelection
        ? new Map(focusableCells.map((cell) => [cell.key, cell]))
        : EMPTY_FOCUSABLE_CELL_MAP,
    [cellSelection, focusableCells],
  );

  const slotOwnerMap = useMemo(() => {
    if (!cellSelection) {
      return EMPTY_SLOT_OWNER_MAP;
    }

    const map = new Map<string, string>();

    focusableCells.forEach((cell) => {
      for (
        let rowIndex = cell.rowIndex;
        rowIndex < cell.rowIndex + cell.rowSpan;
        rowIndex += 1
      ) {
        for (
          let colIndex = cell.colIndex;
          colIndex < cell.colIndex + cell.colSpan;
          colIndex += 1
        ) {
          map.set(getGridSlotKey(rowIndex, colIndex), cell.key);
        }
      }
    });

    return map;
  }, [cellSelection, focusableCells]);

  const totalGridRows = headerRowCount + Math.max(groupedBodyEntries.length, 1);
  const [requestedActiveCellKey, setRequestedActiveCellKey] = useState<
    string | null | undefined
  >(undefined);
  const activeCellKey = useMemo(() => {
    if (!cellSelection || focusableCells.length === 0) {
      return null;
    }

    if (requestedActiveCellKey === null) {
      return null;
    }

    if (
      requestedActiveCellKey !== undefined &&
      focusableCellMap.has(requestedActiveCellKey)
    ) {
      return requestedActiveCellKey;
    }

    return focusableCells[0]?.key ?? null;
  }, [cellSelection, focusableCells, focusableCellMap, requestedActiveCellKey]);
  const clickAwayRef = useOnClickOutside(() => {
    if (!cellSelection) {
      return;
    }

    setRequestedActiveCellKey(null);
  });
  const mergedContainerRef = useMergedRefs<HTMLDivElement>(
    tableAreaRef,
    clickAwayRef,
  );

  const focusCell = useCallback(
    (cellKey: string) => {
      if (!cellSelection) {
        return;
      }

      setRequestedActiveCellKey(cellKey);

      const itemIndex = focusableCellMap.get(cellKey)?.itemIndex;

      if (shouldVirtualizeBody && itemIndex !== undefined) {
        virtuosoRef.current?.scrollToIndex({
          index: itemIndex,
          align: "center",
          behavior: "auto",
        });
      }

      requestAnimationFrame(() => {
        const node = cellRefs.current[cellKey];

        node?.focus({ preventScroll: true });
        if (
          !shouldVirtualizeBody &&
          typeof node?.scrollIntoView === "function"
        ) {
          node.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      });
    },
    [cellSelection, focusableCellMap, shouldVirtualizeBody, virtuosoRef],
  );

  useLayoutEffect(() => {
    if (!cellSelection || !activeCellKey) {
      return;
    }

    const node = cellRefs.current[activeCellKey];

    if (!node) {
      return;
    }

    const frameId = requestAnimationFrame(() => {
      if (cellRefs.current[activeCellKey] === node) {
        node.focus({ preventScroll: true });
      }
    });

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [activeCellKey, cellSelection]);

  const moveFocusByCoordinates = useCallback(
    (
      currentCell: FocusableGridCell,
      nextRowIndex: number,
      nextColIndex: number,
      rowStep: number,
      colStep: number,
    ) => {
      let rowIndex = nextRowIndex;
      let colIndex = nextColIndex;

      while (
        rowIndex >= 1 &&
        rowIndex <= totalGridRows &&
        colIndex >= 1 &&
        colIndex <= totalColumnCount
      ) {
        const nextKey = slotOwnerMap.get(getGridSlotKey(rowIndex, colIndex));

        if (nextKey && nextKey !== currentCell.key) {
          focusCell(nextKey);
          return true;
        }

        rowIndex += rowStep;
        colIndex += colStep;
      }

      return false;
    },
    [focusCell, slotOwnerMap, totalColumnCount, totalGridRows],
  );

  const activateFocusedCell = useCallback(
    (cell: FocusableGridCell) => {
      switch (cell.kind) {
        case "group-row":
          if (cell.groupKey && cell.collapsible) {
            toggleGroup(cell.groupKey);
          }
          return;

        case "body-checkbox":
          if (cell.rowKey !== undefined) {
            toggleRowSelection(cell.rowKey);
          }
          return;

        case "body-actions": {
          const trigger = actionTriggerRefs.current[cell.key];
          trigger?.click();
          return;
        }

        default:
          return;
      }
    },
    [toggleGroup, toggleRowSelection],
  );

  const handleCellKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>, cellKey: string) => {
      if (event.target !== event.currentTarget) {
        return;
      }

      const currentCell = focusableCellMap.get(cellKey);

      if (!currentCell) {
        return;
      }

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();

          if (
            currentCell.kind === "group-row" &&
            currentCell.collapsible &&
            currentCell.groupKey &&
            !currentCell.collapsed
          ) {
            toggleGroup(currentCell.groupKey);
            return;
          }

          moveFocusByCoordinates(
            currentCell,
            currentCell.rowIndex,
            currentCell.colIndex - 1,
            0,
            -1,
          );
          return;

        case "ArrowRight":
          event.preventDefault();

          if (
            currentCell.kind === "group-row" &&
            currentCell.collapsible &&
            currentCell.groupKey &&
            currentCell.collapsed
          ) {
            toggleGroup(currentCell.groupKey);
            return;
          }

          moveFocusByCoordinates(
            currentCell,
            currentCell.rowIndex,
            currentCell.colIndex + currentCell.colSpan,
            0,
            1,
          );
          return;

        case "ArrowUp":
          event.preventDefault();
          moveFocusByCoordinates(
            currentCell,
            currentCell.rowIndex - 1,
            currentCell.colIndex,
            -1,
            0,
          );
          return;

        case "ArrowDown":
          event.preventDefault();
          moveFocusByCoordinates(
            currentCell,
            currentCell.rowIndex + currentCell.rowSpan,
            currentCell.colIndex,
            1,
            0,
          );
          return;

        case "Home":
          event.preventDefault();

          if (event.ctrlKey || event.metaKey) {
            const firstCellKey = focusableCells[0]?.key;

            if (firstCellKey) {
              focusCell(firstCellKey);
            }

            return;
          }

          moveFocusByCoordinates(currentCell, currentCell.rowIndex, 1, 0, 1);
          return;

        case "End":
          event.preventDefault();

          if (event.ctrlKey || event.metaKey) {
            const lastCellKey = focusableCells[focusableCells.length - 1]?.key;

            if (lastCellKey) {
              focusCell(lastCellKey);
            }

            return;
          }

          moveFocusByCoordinates(
            currentCell,
            currentCell.rowIndex,
            totalColumnCount,
            0,
            -1,
          );
          return;

        case "PageUp":
          event.preventDefault();
          moveFocusByCoordinates(
            currentCell,
            headerRowCount + 1,
            currentCell.colIndex,
            1,
            0,
          );
          return;

        case "PageDown":
          event.preventDefault();
          moveFocusByCoordinates(
            currentCell,
            totalGridRows,
            currentCell.colIndex,
            -1,
            0,
          );
          return;

        case "Enter":
        case " ":
        case "Space":
          event.preventDefault();
          activateFocusedCell(currentCell);
          return;

        default:
          return;
      }
    },
    [
      activateFocusedCell,
      focusCell,
      focusableCellMap,
      focusableCells,
      headerRowCount,
      moveFocusByCoordinates,
      toggleGroup,
      totalColumnCount,
      totalGridRows,
    ],
  );

  const getFocusableCellProps = useCallback(
    (cell: FocusableGridCell): FocusableCellDomProps => ({
      id: getGridCellDomId(cell.key),
      role: "gridcell",
      tabIndex: cellSelection
        ? activeCellKey === cell.key
          ? 0
          : -1
        : undefined,
      "aria-colindex": cell.colIndex,
      "aria-rowindex": cell.rowIndex,
      "aria-colspan": cell.colSpan > 1 ? cell.colSpan : undefined,
      "aria-rowspan": cell.rowSpan > 1 ? cell.rowSpan : undefined,
      "aria-selected": cell.selected || undefined,
      "aria-expanded":
        cell.kind === "group-row" && cell.collapsible
          ? !cell.collapsed
          : undefined,
      ref: cellSelection
        ? (node: HTMLDivElement | null) => {
            cellRefs.current[cell.key] = node;
          }
        : undefined,
      onFocus: cellSelection
        ? () => {
            setRequestedActiveCellKey(cell.key);
          }
        : undefined,
      onClick: cellSelection
        ? () => {
            setRequestedActiveCellKey(cell.key);
          }
        : undefined,
      onKeyDown: cellSelection
        ? (event: KeyboardEvent<HTMLDivElement>) =>
            handleCellKeyDown(event, cell.key)
        : undefined,
    }),
    [activeCellKey, cellSelection, handleCellKeyDown],
  );

  return {
    activeCellKey,
    mergedContainerRef,
    getFocusableCellProps,
    actionTriggerRefs,
    totalGridRows,
  };
}
