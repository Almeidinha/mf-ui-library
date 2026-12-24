import { ZIndex } from "foundation/z-index";
import {
  computeAnchoredPosition,
  FixedPos,
  Placement,
} from "helpers/portal-position";
import { DialogFocusContext } from "hooks/useDialogFocus";
import { useRepositionOnScroll } from "hooks/useRepositionOnScroll";
import {
  CSSProperties,
  ReactNode,
  RefObject,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

type AnchoredLayerProps = {
  open: boolean;
  disablePortal?: boolean;
  /**
   * When `disablePortal` is true, still apply the computed fixed
   * positioning to the inline wrapper. For consumers whose panel does not
   * position itself (e.g. ContextMenu); leave off for self-positioning
   * panels (e.g. Combobox).
   */
  inlineFixed?: boolean;
  portalContainer?: HTMLElement;
  anchorRef?: RefObject<HTMLElement | null>;
  placement: Placement;
  offset: number;
  viewportPadding?: number;
  matchAnchorWidth?: boolean;
  zIndex?: number;
  children: ReactNode;
};

type PortalLayout = FixedPos & {
  width?: number;
};

/**
 * Nearest ancestor that becomes the containing block for fixed-position
 * descendants (transform/filter/perspective/will-change/contain), or null
 * when fixed positioning is relative to the viewport. Also reports the
 * ancestor's scale from its transform matrix, when parseable.
 */
function getFixedContainingBlock(el: HTMLElement): {
  element: HTMLElement;
  scaleX: number;
  scaleY: number;
} | null {
  let node = el.parentElement;

  while (node) {
    const style = window.getComputedStyle(node);
    const containTokens = style.contain.split(/\s+/);

    if (
      style.transform !== "none" ||
      style.perspective !== "none" ||
      style.filter !== "none" ||
      style.backdropFilter !== "none" ||
      /(transform|filter|perspective)/.test(style.willChange) ||
      containTokens.some((token) =>
        ["paint", "layout", "strict", "content"].includes(token),
      )
    ) {
      let scaleX = 1;
      let scaleY = 1;
      const matrix = /matrix(?:3d)?\(([^)]+)\)/.exec(style.transform);

      if (matrix) {
        const values = matrix[1].split(",").map((value) => parseFloat(value));
        if (values.length === 6) {
          // matrix(a, b, c, d, e, f): scaleY is d (index 3)
          scaleX = values[0];
          scaleY = values[3];
        } else if (values.length === 16) {
          // matrix3d is column-major: scaleY (m22) is index 5
          scaleX = values[0];
          scaleY = values[5];
        }
      }

      return { element: node, scaleX, scaleY };
    }

    node = node.parentElement;
  }

  return null;
}

/**
 * Renders children in a fixed-position layer anchored to `anchorRef`.
 * Keeps the layer inside the viewport and, when portalled, outside any
 * `overflow: hidden` ancestor. Dialog-aware: layers opened from inside a
 * dialog stack above it and stay part of its focus management.
 */
export function AnchoredLayer({
  open,
  disablePortal = true,
  inlineFixed = false,
  portalContainer,
  anchorRef,
  placement,
  offset,
  viewportPadding = 8,
  matchAnchorWidth = true,
  zIndex,
  children,
}: AnchoredLayerProps) {
  const dialogId = useContext(DialogFocusContext);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const positioningEnabled = !disablePortal || inlineFixed;

  const [layout, setLayout] = useState<PortalLayout>({
    top: viewportPadding,
    left: viewportPadding,
    width: undefined,
  });

  const setPanelRef = useCallback((node: HTMLDivElement | null) => {
    panelRef.current = node;
  }, []);

  const updatePosition = useCallback(() => {
    if (!open || (disablePortal && !inlineFixed)) {
      return;
    }

    const anchorEl = anchorRef?.current ?? null;

    if (!anchorEl) {
      setLayout({
        top: viewportPadding,
        left: viewportPadding,
        width: undefined,
      });
      return;
    }

    const anchorRect = anchorEl.getBoundingClientRect();
    const anchorWidth = Math.round(anchorRect.width) || undefined;

    const panelEl = panelRef.current;
    const rect = panelEl?.getBoundingClientRect();

    const panelWidth = Math.round(rect?.width ?? 0) || anchorWidth || 1;

    const panelHeight = Math.round(rect?.height ?? 0) || undefined;

    const next = computeAnchoredPosition({
      anchorEl,
      placement,
      offset,
      panelWidth: matchAnchorWidth && anchorWidth ? anchorWidth : panelWidth,
      panelHeight,
      viewportPadding,
    });

    let { top, left } = next;

    // Inline-fixed wrappers live inside the anchor's tree: under a
    // transformed ancestor, fixed positioning is relative to that ancestor
    // rather than the viewport, so convert the viewport coordinates that
    // computeAnchoredPosition returns into containing-block coordinates.
    if (disablePortal && inlineFixed && panelEl) {
      const containingBlock = getFixedContainingBlock(panelEl);

      if (containingBlock) {
        const { element, scaleX, scaleY } = containingBlock;
        const cbRect = element.getBoundingClientRect();

        if (scaleX !== 0 && scaleY !== 0) {
          left = (left - cbRect.left) / scaleX - element.clientLeft;
          top = (top - cbRect.top) / scaleY - element.clientTop;
        }
      }
    }

    setLayout({
      top,
      left,
      width: matchAnchorWidth ? anchorWidth : undefined,
    });
  }, [
    open,
    disablePortal,
    inlineFixed,
    anchorRef,
    placement,
    offset,
    viewportPadding,
    matchAnchorWidth,
  ]);

  // Position synchronously in a layout effect so the first paint is already
  // at the computed coordinates instead of flashing at the initial
  // (viewportPadding, viewportPadding) layout for a frame or two.
  useLayoutEffect(() => {
    // Measuring the mounted DOM is an external-system read; the layout
    // state update flushes before paint, so no stale position is shown.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updatePosition();
  }, [updatePosition]);

  useRepositionOnScroll({
    enabled: open && positioningEnabled,
    onReposition: updatePosition,
    anchorRef,
    panelRef,
  });

  const portalStyle: CSSProperties | undefined = !positioningEnabled
    ? undefined
    : {
        position: "fixed",
        top: layout.top,
        left: layout.left,
        width: layout.width,
        zIndex: zIndex ?? (dialogId ? ZIndex.dialogPopover : ZIndex.overlay),
        boxSizing: "border-box",
      };

  const content = (
    <div
      ref={setPanelRef}
      style={portalStyle}
      data-mf-dialog-owner={dialogId ?? undefined}
    >
      {children}
    </div>
  );

  if (disablePortal) {
    return content;
  }

  const target =
    portalContainer ?? (typeof document !== "undefined" ? document.body : null);

  if (!target) {
    return null;
  }

  return createPortal(content, target);
}
