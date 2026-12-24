import { KeyboardEvent, RefObject, useCallback, useEffect } from "react";

export function getEnabledMenuItems(
  container: HTMLElement | null,
): HTMLElement[] {
  if (!container) {
    return [];
  }

  return Array.from(
    container.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])',
    ),
  );
}

export type UseMenuFocusArgs = {
  containerRef: RefObject<HTMLElement | null>;
  anchorRef?: RefObject<HTMLElement | null>;
  onClose?: () => void;
  enabled?: boolean;
  /** Moves focus to the first item when the menu opens. */
  autoFocus?: boolean;
};

/**
 * Roving-focus keyboard behavior for menus whose items are real focusable
 * elements (as opposed to the active-descendant pattern used by Select).
 */
export function useMenuFocus({
  containerRef,
  anchorRef,
  onClose,
  enabled = true,
  autoFocus = true,
}: UseMenuFocusArgs) {
  useEffect(() => {
    if (!enabled || !autoFocus) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      // Opening a menu must not scroll the page: preventScroll keeps focus
      // from scrolling the first item into view (which would immediately
      // dismiss scroll-sensitive menus like ContextMenu).
      getEnabledMenuItems(containerRef.current)[0]?.focus({
        preventScroll: true,
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [enabled, autoFocus, containerRef]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const items = getEnabledMenuItems(containerRef.current);

      if (items.length === 0) {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose?.();
          anchorRef?.current?.focus?.();
        }
        return;
      }

      const activeIndex = items.findIndex(
        (item) => item === document.activeElement,
      );

      switch (event.key) {
        case "Escape":
          event.preventDefault();
          onClose?.();
          anchorRef?.current?.focus?.();
          break;

        case "ArrowDown": {
          event.preventDefault();
          const nextIndex =
            activeIndex === -1 ? 0 : (activeIndex + 1) % items.length;
          items[nextIndex]?.focus();
          break;
        }

        case "ArrowUp": {
          event.preventDefault();
          const nextIndex =
            activeIndex === -1
              ? items.length - 1
              : (activeIndex - 1 + items.length) % items.length;
          items[nextIndex]?.focus();
          break;
        }

        case "Home":
          event.preventDefault();
          items[0]?.focus();
          break;

        case "End":
          event.preventDefault();
          items[items.length - 1]?.focus();
          break;

        case "Tab":
          onClose?.();
          break;

        default:
          break;
      }
    },
    [anchorRef, containerRef, onClose],
  );

  return { handleKeyDown };
}
