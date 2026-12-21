import {
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const MIN_COLUMN_WIDTH = 64;

type DragState = {
  field: string;
  startX: number;
  startWidth: number;
};

export type UseDataGridColumnResizeArgs = {
  enabled?: boolean;
  minWidth?: number;
  onColumnResize?: (field: string, width: number) => void;
};

/**
 * Tracks user-resized column widths for DataGrid. Widths are applied on top of
 * the measured column widths and reset on double click.
 */
export function useDataGridColumnResize({
  enabled = false,
  minWidth = MIN_COLUMN_WIDTH,
  onColumnResize,
}: UseDataGridColumnResizeArgs) {
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const widthsRef = useRef(columnWidths);
  const onColumnResizeRef = useRef(onColumnResize);
  const dragRef = useRef<DragState | null>(null);

  useEffect(() => {
    widthsRef.current = columnWidths;
  }, [columnWidths]);

  useEffect(() => {
    onColumnResizeRef.current = onColumnResize;
  }, [onColumnResize]);

  const startResize = useCallback(
    (field: string, event: ReactPointerEvent, startWidth: number) => {
      if (!enabled) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      dragRef.current = { field, startX: event.clientX, startWidth };
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    },
    [enabled],
  );

  const resetColumnWidth = useCallback((field: string) => {
    setColumnWidths((previous) => {
      if (!(field in previous)) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleMove = (event: PointerEvent) => {
      const drag = dragRef.current;

      if (!drag) {
        return;
      }

      const width = Math.max(
        minWidth,
        Math.round(drag.startWidth + event.clientX - drag.startX),
      );

      setColumnWidths((previous) =>
        previous[drag.field] === width
          ? previous
          : { ...previous, [drag.field]: width },
      );
    };

    const finish = () => {
      const drag = dragRef.current;

      if (!drag) {
        return;
      }

      dragRef.current = null;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";

      const width = widthsRef.current[drag.field];
      if (width !== undefined) {
        onColumnResizeRef.current?.(drag.field, width);
      }
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, [enabled, minWidth]);

  return { columnWidths, startResize, resetColumnWidth };
}
